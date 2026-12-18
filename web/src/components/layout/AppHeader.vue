<script setup>
import { MenuIcon } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth.store';
import { computed, onMounted } from 'vue';
import { useAcademicYearStore } from '../../stores/academic-year.store';
import { storeToRefs } from 'pinia';

defineEmits(['toggle-sidebar'])

const authStore = useAuthStore()
const academicYearStore = useAcademicYearStore()

const { activeAcademicYear } = storeToRefs(academicYearStore)

const userInitial = computed(() => {
    return authStore.user?.name ?.split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase() || ''
})

onMounted(() => {
    academicYearStore.fetchActiveAcademicYear();
});
</script>

<template>
  <header class="h-16 bg-white border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
    <div class="flex items-center gap-4">
      <button @click="$emit('toggle-sidebar')" class="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 focus:outline-none">
        <MenuIcon :size="20"/>
      </button>
    </div>

    <div class="flex items-center gap-3">
      <div class="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-100">
        <span class="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
        T.A. {{ activeAcademicYear?.name || '-' }}
      </div>

      <button class="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 relative transition-colors">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>
        <span class="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
      </button>

      <div class="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

      <div class="flex items-center gap-3 pl-1">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20 text-sm">
          AD
        </div>
        <div class="hidden lg:block text-left">
          <p class="text-xs font-bold text-slate-800">
              {{ authStore.user?.name }}
          </p>

          <p class="text-[11px] text-slate-500">
              {{ authStore.user?.role }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
