<script setup lang="ts">
import AppSidebar from '../components/layout/AppSidebar.vue';
import AppHeader from '../components/layout/AppHeader.vue';
import { ref } from 'vue'
import { RouterView } from 'vue-router';

const isSidebarOpen = ref(false)
</script>

<template>
  <div
    class="flex h-[100dvh] w-full overflow-hidden bg-slate-100 font-sans text-slate-800">
    <AppSidebar :is-open="isSidebarOpen" @close="isSidebarOpen = false"/>

    <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
      <AppHeader @toggle-sidebar="isSidebarOpen = !isSidebarOpen"/>

      <main class="min-h-0 flex-1 overflow-y-auto bg-slate-100">
        <div class="mx-auto w-full max-w-[1600px] space-y-6 p-5 md:p-8">
          <RouterView/>
        </div>
      </main>
    </div>
  </div>
</template>