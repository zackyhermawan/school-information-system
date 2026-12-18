
import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { AuthUser, LoginRequest } from '../types/auth';
import * as authService from "../services/auth.service"

export const useAuthStore = defineStore('auth', () => {
    const user = ref<AuthUser | null>(null);
    const accessToken = ref<string | null>(null);
    const isInitialized = ref(false);

    let initializationPromise: Promise<void> | null = null;

    const isAuthenticated = computed(() => !!accessToken.value && !!user.value);

    const mustChangePassword = computed(() => user.value?.mustChangePassword ?? false);
    
    const initializeAuth = async () => {
        if (isInitialized.value) return;

        if (initializationPromise) {
            return initializationPromise;
        }

        initializationPromise = (async () => {
            try {
                await refreshAccessToken();

                const currentUser = await authService.currentUser();

                user.value = currentUser;
            } catch (error) {
                clearSession();
            } finally {
                isInitialized.value = true;
                initializationPromise = null;
            }
        })();

        return initializationPromise;
    };

    const login = async (payload: LoginRequest) => {
        const result = await authService.login(payload);

        user.value = result.user;
        accessToken.value = result.accessToken;

        return result;
    };

    const refreshAccessToken = async () => {
        const result = await authService.refresh();

        accessToken.value = result.accessToken;

        return result.accessToken;
    };

    const clearSession = () => {
        user.value = null;
        accessToken.value = null;
    };


    const logout = async () => {
        try {
            await authService.logout();
        } finally {
            clearSession();
        }
    };

    const updateUser = (updatedUser: AuthUser) => {
        user.value = updatedUser;
    };

    return {
        user,
        accessToken,
        isInitialized,
        isAuthenticated,
        mustChangePassword,
        initializeAuth,
        login,
        refreshAccessToken,
        clearSession,
        logout,
        updateUser,
    };
});
