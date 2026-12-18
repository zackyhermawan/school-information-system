
import type { Router, RouteLocationRaw } from 'vue-router';
import type { UserRole } from '../types/auth';
import { useAuthStore } from '../stores/auth.store';

const dashboardRoutes: Partial<Record<UserRole, string>> = {
    ADMIN: 'admin-dashboard',
    TEACHER: 'teacher-dashboard',
    PRINCIPAL: 'principal-dashboard',
    STUDENT: 'student-dashboard',
    PARENT: 'parent-dashboard',
};

const getDashboardRoute = (role: UserRole | undefined, router: Router): RouteLocationRaw | false => {
    if (!role) return false;

    const routeName = dashboardRoutes[role];

    if (!routeName || !router.hasRoute(routeName)) {
        return false;
    }

    return { name: routeName };
};

export const setupGuards = (router: Router) => {
    router.beforeEach((to) => {
        const authStore = useAuthStore();

        const requiresAuth = to.matched.some(
            (record) => record.meta.requiresAuth,
        );

        const guestOnly = to.matched.some(
            (record) => record.meta.guestOnly,
        );

        const allowPasswordChange = to.matched.some(
            (record) => record.meta.allowPasswordChange,
        );

        // Mengambil seluruh role yang dibutuhkan dari matched routes.
        const requiredRoles = to.matched.flatMap(
            (record) => record.meta.roles ?? [],
        );

        // 1. Halaman yang membutuhkan autentikasi.
        if (requiresAuth && !authStore.isAuthenticated) {
            return {
                name: 'login',
                query: { redirect: to.fullPath },
            };
        }

        // 2. User wajib mengganti password terlebih dahulu.
        if (authStore.isAuthenticated && authStore.mustChangePassword) {
            if (!allowPasswordChange) {
                return { name: 'change-password' };
            }
        }

        // 3. User yang sudah mengganti password
        // tidak perlu mengakses halaman change password.
        if (authStore.isAuthenticated && !authStore.mustChangePassword && allowPasswordChange) {
            return getDashboardRoute(authStore.user?.role, router);
        }

        // 4. User yang sudah login tidak perlu kembali ke login.
        if (guestOnly && authStore.isAuthenticated) {
            return getDashboardRoute(authStore.user?.role, router);
        }

        // 5. Validasi role pengguna.
        if (requiredRoles.length > 0 && !requiredRoles.includes(authStore.user?.role as UserRole)) {
            return getDashboardRoute(authStore.user?.role, router);
        }
    });
};
