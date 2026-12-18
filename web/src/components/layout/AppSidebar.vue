<script setup>
import { BookOpen, BriefcaseBusiness, CalendarClock, CalendarDays, CalendarRange, ChartColumn, ClipboardList, Clock, ContactRound, DoorOpen, FileSpreadsheet, GraduationCap, LayoutDashboard, LogOut, Presentation, School, UserCheck, Users, X } from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';
import { alertConfirm } from '../../utils/alert';
import { computed } from 'vue';

defineProps({
  isOpen: Boolean
})
defineEmits(['close'])

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter();

const isActive = (path) => {
    if (path === '/admin' || path === '/teacher') {
        return route.path === path;
    }

    if (path === '/admin/academic-years') {
        return (
            route.path.startsWith(path) ||
            route.path.startsWith('/admin/semesters/')
        );
    }

    if (path === '/admin/attendances') {
        return (
            route.path === path ||
            (
                route.path.startsWith(`${path}/`) &&
                route.path !== '/admin/attendances/summary'
            )
        );
    }

    if (path === '/teacher/attendances') {
        return (
            route.path === path ||
            (
                route.path.startsWith(`${path}/`) &&
                !route.path.startsWith(`${path}/history`) &&
                !route.path.startsWith(`${path}/summary`)
            )
        );
    }

    return route.path === path || route.path.startsWith(`${path}/`);
};

const menuGroups = computed(() => {
  switch (authStore.user?.role) {
    case 'ADMIN':
      return adminMenuGroups

    case 'TEACHER':
      return teacherMenuGroups

    default:
      return []
  }
})

const adminMenuGroups = [
  {
    title: '',
    items: [
      {
        name: 'Dashboard',
        path: '/admin',
        icon: LayoutDashboard
      }
    ]
  },
  {
    title: 'Manajemen Pengguna',
    items: [
      {
        name: 'Data Guru',
        path: '/admin/teachers',
        icon: Users
      },
      {
        name: 'Data Siswa',
        path: '/admin/students',
        icon: BriefcaseBusiness
      },
      {
        name: 'Data Orang Tua',
        path: '/admin/parents',
        icon: ContactRound
      },
    ]
  },
  {
    title: 'Manajemen Akademik',
    items: [
      {
        name: 'Mata Pelajaran',
        path: '/admin/subjects',
        icon: BookOpen
      },
      {
        name: 'Ruangan',
        path: '/admin/rooms',
        icon: DoorOpen
      },
      {
        name: 'Tahun Ajaran & Semester',
        path: '/admin/academic-years',
        icon: CalendarDays
      },
      {
        name: 'Daftar Kelas',
        path: '/admin/class-groups',
        icon: School
      },
    ]
  },
  {
    title: 'Manajemen Jadwal',
    items: [
      {
        name: 'Jam Pelajaran',
        path: '/admin/time-slots',
        icon: Clock
      },
      {
        name: 'Jadwal Pelajaran',
        path: '/admin/schedules',
        icon: CalendarRange
      },
    ]
  },
  {
    title: 'Kehadiran',
    items: [
      {
        name: 'Riwayat Kehadiran',
        path: '/admin/attendances',
        icon: CalendarClock
      },
      {
        name: 'Ringkasan Kehadiran',
        path: '/admin/attendances/summary',
        icon: FileSpreadsheet
      },
    ]
  }
]

const teacherMenuGroups = [
  {
    title: '',
    items: [
      {
        name: 'Dashboard',
        path: '/teacher',
        icon: LayoutDashboard
      },
      {
        name: 'Jadwal Mengajar',
        path: '/teacher/schedules',
        icon: CalendarRange
      }
    ]
  },
  {
    title: 'Presensi Siswa',
    items: [
      {
        name: 'Input Absensi',
        path: '/teacher/attendances',
        icon: UserCheck
      },
      {
        name: 'Riwayat Kehadiran',
        path: '/teacher/attendances/history',
        icon: CalendarClock
      },
      {
        name: 'Ringkasan Kehadiran',
        path: '/teacher/attendances/summary',
        icon: FileSpreadsheet
      },
    ]
  }
]

const handleLogout = async () => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin logout?`)

  if (!confirmation.isConfirmed) return
  
  try {
      await authStore.logout();
  } catch (error) {
      console.error('Logout error:', error);
  } finally {
      await router.replace({ name: 'login' });
  }
};
</script>

<template>
  <div class="h-full flex flex-col">
    <div v-if="isOpen" @click="$emit('close')"  class="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm md:hidden transition-opacity"></div>

    <aside class="fixed inset-y-0 left-0 z-40 w-64 h-full bg-slate-950 text-slate-400 transition-transform duration-300 ease-in-out md:static md:translate-x-0 flex flex-col justify-between border-r border-slate-800/80 flex-shrink-0" :class="isOpen ? 'translate-x-0' : '-translate-x-full'">
      <div class="flex flex-col h-full">
        <div class="flex items-center justify-between h-16 px-6 bg-slate-950 border-b border-slate-800/80 shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-slate-950 text-base shadow-sm">
              S
            </div>
            <div>
              <h1 class="font-bold text-sm text-slate-100 tracking-wide leading-none">EduSchool</h1>
              <span class="text-[10px] text-slate-500 font-medium">Information System</span>
            </div>
          </div>
          <button @click="$emit('close')" class="md:hidden text-slate-400 hover:text-white">
            <X :size="20"/>
          </button>
        </div>

        <nav class="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          <div v-for="item in menuGroups" :key="item.title">
            <p class="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{{ item.title }}</p>
            <ul class="space-y-1">
              <li v-for="item in item.items" :key="item.path">
                <RouterLink :to="item.path" class="flex items-center gap-3 px-3 py-2 rounded-lg text-xs" :class="isActive(item.path) ? 'bg-teal-500/10 text-teal-400 font-medium border border-teal-500/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'">
                  <component :is="item.icon" :size="16" :stroke-width="1.8" />
                  <span>{{ item.name }}</span>
                </RouterLink>
              </li>
            </ul>
          </div>
        </nav>

        <div class="p-3 border-t border-slate-800/80 bg-slate-950 shrink-0">
          <button @click="handleLogout" class="w-full flex items-center justify-center cursor-pointer gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-slate-800 text-xs font-medium transition-all">
            <LogOut :size="16" />
            <span>Keluar System</span>
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>