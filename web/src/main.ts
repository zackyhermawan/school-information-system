import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router/index.ts'
import { createPinia } from 'pinia'

import '@fontsource/poppins/300.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/700.css'
import { useAuthStore } from './stores/auth.store.ts'
import api from './services/api.ts'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

const app = createApp(App);
const pinia = createPinia();

let refreshPromise: Promise<string> | null = null;

const refreshAccessTokenWithLock = async (
    authStore: ReturnType<typeof useAuthStore>,
) => {
    return navigator.locks.request(
        'school-information-system-auth-refresh',
        async () => {
            return authStore.refreshAccessToken();
        },
    );
};

const initializeApp = async () => {
    app.use(pinia);

    const authStore = useAuthStore(pinia);

    api.interceptors.request.use((config) => {
        if (authStore.accessToken) {
            config.headers.set(
                'Authorization',
                `Bearer ${authStore.accessToken}`,
            );
        }

        return config;
    });

    api.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const originalRequest = error.config as | (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

            if (!originalRequest || error.response?.status !== 401) {
                return Promise.reject(error);
            }

            const requestUrl = originalRequest.url ?? '';

            const isAuthEndpoint = [
                '/auth/login',
                '/auth/refresh',
                '/auth/logout',
            ].some((endpoint) => requestUrl.includes(endpoint));

            if (isAuthEndpoint) {
                return Promise.reject(error);
            }

            if (originalRequest._retry) {
                authStore.clearSession();

                void router.push({ name: 'login' });

                return Promise.reject(error);
            }

            originalRequest._retry = true;

            try {
                if (!refreshPromise) {
                    refreshPromise = refreshAccessTokenWithLock(authStore).finally(() => {
                        refreshPromise = null;
                    });
                }

                const newAccessToken = await refreshPromise;

                originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`);

                return api(originalRequest);
            } catch (refreshError) {
                const refreshErrorResponse = (refreshError as AxiosError).response;

                const status = refreshErrorResponse?.status;

                if (status === 401 || status === 403) {
                    authStore.clearSession();

                    void router.push({ name: 'login' });
                }

                return Promise.reject(refreshError);
            }
        },
    );

    await authStore.initializeAuth();

    app.use(router);

    await router.isReady();

    app.mount('#app');
};

initializeApp();