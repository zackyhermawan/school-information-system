
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { AxiosError } from 'axios';

import {
    ShieldCheck,
    UserRound,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
} from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth.store';
import type { UserRole } from '../../types/auth';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
    username: '',
    password: '',
    rememberMe: false,
});

const isLoading = ref(false);
const showPassword = ref(false);
const errorMessage = ref('');

const dashboardRoutes: Record<UserRole, string> = {
    ADMIN: 'admin-dashboard',
    TEACHER: 'teacher-dashboard',
    PRINCIPAL: 'principal-dashboard',
    STUDENT: 'student-dashboard',
    PARENT: 'parent-dashboard',
};

const handleLogin = async () => {
    errorMessage.value = '';

    if (!form.username.trim() || !form.password) {
        errorMessage.value = 'Username dan password wajib diisi.';
        return;
    }

    try {
        isLoading.value = true;

        await authStore.login({
            username: form.username.trim(),
            password: form.password,
        });

        if (authStore.mustChangePassword) {
            await router.push({ name: 'change-password' });
            return;
        }

        const dashboardRoute = dashboardRoutes[authStore.user!.role];

        await router.push({ name: dashboardRoute });
    } catch (error) {
        const axiosError = error as AxiosError<{ message?: string }>;

        errorMessage.value = axiosError.response?.data?.message || 'Terjadi kesalahan. Silakan coba beberapa saat lagi.';
    } finally {
        isLoading.value = false;
    }
};
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8">
    <div class="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-2xl border border-slate-100">
      <div class="text-center space-y-2">
        <div class="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md">
          <ShieldCheck class="h-6 w-6" />
        </div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900">
          EduSchool Admin Portal
        </h2>
        <p class="text-xs text-slate-500">
          Silakan masuk menggunakan akun Anda.
        </p>
      </div>

      <form class="mt-8 space-y-5" @submit.prevent="handleLogin">
        <div class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Username</label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <UserRound class="h-4 w-4" />
              </span>
              <input v-model="form.username" type="text" required autocomplete="username" placeholder="Masukkan username Anda" class="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none transition-all"/>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="block text-xs font-medium text-slate-700">Password</label>
              <a href="#" @click.prevent class="text-[11px] font-medium text-teal-600 hover:text-teal-700">Lupa password?</a>
            </div>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Lock class="h-4 w-4" />
              </span>
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" required autocomplete="current-password" placeholder="••••••••" class="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-10 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none transition-all font-mono"/>
              <button type="button" @click="showPassword = !showPassword" class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer">
                <Eye v-if="!showPassword" class="h-4 w-4" />
                <EyeOff v-else class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
          <p class="text-xs text-red-600">
            {{ errorMessage }}
          </p>
        </div>

        <div class="flex items-center justify-between text-xs">
          <div class="flex items-center gap-2">
            <input id="remember-me" v-model="form.rememberMe" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-0 cursor-pointer" />
            <label for="remember-me" class="text-slate-600 cursor-pointer select-none">Ingat saya</label>
          </div>
        </div>

        <button type="submit" :disabled="isLoading" class="group relative flex w-full justify-center items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 focus:outline-none transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">
          {{ isLoading ? 'Sedang masuk...' : 'Masuk ke Dashboard' }}
          <ArrowRight v-if="!isLoading" class="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          <span v-else class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
        </button>
      </form>

      <div class="text-center pt-2 border-t border-slate-100">
        <p class="text-[11px] text-slate-400">
          &copy; 2026 EduSchool Information System. All rights reserved.
        </p>
      </div>
    </div>
  </div>
</template>
