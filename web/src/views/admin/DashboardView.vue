<script setup lang="ts">
import { computed } from 'vue'

const currentDate = computed(() => {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date())
})

const statistics = [
  {
    title: 'Total Siswa',
    value: '1.248',
    change: '+12%',
    description: 'dibanding periode sebelumnya',
    icon: '<path stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm12 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>'
  },
  {
    title: 'Tenaga Pengajar',
    value: '84',
    change: null,
    description: 'guru terdaftar',
    icon: '<path stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.42A12.08 12.08 0 0118 16.5V19m-6-5l-6.16-3.42A12.08 12.08 0 006 16.5V19m0 0h12"/>'
  },
  {
    title: 'Rombongan Belajar',
    value: '36',
    change: null,
    description: 'dari 3 tingkatan kelas',
    icon: '<path stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M5 10V5h14v5M4 10v10h16V10M9 20v-5h6v5"/>'
  },
  {
    title: 'Mata Pelajaran',
    value: '42',
    change: null,
    description: 'mata pelajaran aktif',
    icon: '<path stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>'
  }
]

const classCapacities = [
  {
    grade: 'Kelas X',
    rombel: 12,
    students: 420,
    capacity: 450,
    percentage: 93
  },
  {
    grade: 'Kelas XI',
    rombel: 12,
    students: 396,
    capacity: 450,
    percentage: 88
  },
  {
    grade: 'Kelas XII',
    rombel: 12,
    students: 432,
    capacity: 450,
    percentage: 96
  }
]

const attendance = [
  { label: 'Hadir', value: '1.148', color: 'bg-emerald-500' },
  { label: 'Sakit', value: '32', color: 'bg-amber-400' },
  { label: 'Izin', value: '28', color: 'bg-blue-500' },
  { label: 'Alpa', value: '40', color: 'bg-rose-500' }
]

const activities = [
  {
    id: 1,
    initial: 'AD',
    user: 'Admin Utama',
    description: 'menambahkan 5 data siswa baru.',
    time: '10 menit yang lalu'
  },
  {
    id: 2,
    initial: 'BS',
    user: 'Budi Santoso',
    description: 'memperbarui nilai mata pelajaran Matematika.',
    time: '35 menit yang lalu'
  },
  {
    id: 3,
    initial: 'AD',
    user: 'Admin Utama',
    description: 'mengubah status tahun akademik menjadi aktif.',
    time: '1 jam yang lalu'
  },
  {
    id: 4,
    initial: 'SR',
    user: 'Siti Rahmawati',
    description: 'menginput data kehadiran kelas XI-A.',
    time: '2 jam yang lalu'
  }
]
</script>

<template>
  <section class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Dashboard
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Selamat datang kembali. Berikut ringkasan aktivitas sekolah.
      </p>
    </div>

    <div class="flex items-center gap-2 text-xs text-slate-500">
      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 012 2v14H3V6a2 2 0 012-2z"
        />
      </svg>
      {{ currentDate }}
    </div>
  </section>

  <section>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="stat in statistics"
        :key="stat.title"
        class="rounded-lg border border-slate-200 bg-white p-5"
      >
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm text-slate-500">
              {{ stat.title }}
            </p>

            <h2 class="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              {{ stat.value }}
            </h2>
          </div>

          <div class="rounded-lg bg-slate-100 p-2.5 text-slate-600">
            <svg
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              v-html="stat.icon"/>
          </div>
        </div>

        <div class="mt-4 flex items-center gap-2">
          <span
            v-if="stat.change"
            class="text-xs font-medium text-emerald-700"
          >
            {{ stat.change }}
          </span>

          <span class="text-xs text-slate-400">
            {{ stat.description }}
          </span>
        </div>
      </div>
    </div>
  </section>

  <!-- Main Content -->
  <section class="grid grid-cols-1 gap-5 xl:grid-cols-3">

    <!-- Class Capacity -->
    <div class="rounded-lg border border-slate-200 bg-white p-5 xl:col-span-2">
      <div class="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 class="text-sm font-semibold text-slate-900">
            Kapasitas Rombongan Belajar
          </h2>
          <p class="mt-1 text-xs text-slate-500">
            Perbandingan jumlah siswa dengan kapasitas kelas.
          </p>
        </div>

        <button class="text-xs font-medium text-slate-600 hover:text-slate-900">
          Lihat kelas
        </button>
      </div>

      <div class="mt-5 space-y-6">
        <div v-for="item in classCapacities" :key="item.grade">
          <div class="mb-2 flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-slate-800">
                {{ item.grade }}
              </p>
              <p class="mt-0.5 text-xs text-slate-400">
                {{ item.rombel }} rombongan belajar
              </p>
            </div>

            <div class="text-right">
              <p class="text-sm font-medium text-slate-800">
                {{ item.students }} / {{ item.capacity }}
              </p>
              <p class="mt-0.5 text-xs text-slate-400">
                {{ item.percentage }}% terisi
              </p>
            </div>
          </div>

          <div class="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              class="h-full rounded-full bg-slate-700 transition-all"
              :style="{ width: `${item.percentage}%` }"
            />
          </div>
        </div>
      </div>

      <div class="mt-6 grid grid-cols-3 border-t border-slate-100 pt-5">
        <div>
          <p class="text-xs text-slate-400">Total siswa</p>
          <p class="mt-1 text-base font-semibold text-slate-900">
            1.248
          </p>
        </div>

        <div>
          <p class="text-xs text-slate-400">Total rombel</p>
          <p class="mt-1 text-base font-semibold text-slate-900">
            36
          </p>
        </div>

        <div>
          <p class="text-xs text-slate-400">Rata-rata kelas</p>
          <p class="mt-1 text-base font-semibold text-slate-900">
            35 siswa
          </p>
        </div>
      </div>
    </div>

    <!-- Attendance Summary -->
    <div class="rounded-lg border border-slate-200 bg-white p-5">
      <div class="border-b border-slate-100 pb-4">
        <h2 class="text-sm font-semibold text-slate-900">
          Kehadiran Hari Ini
        </h2>
        <p class="mt-1 text-xs text-slate-500">
          Rekap kehadiran seluruh siswa.
        </p>
      </div>

      <div class="py-6 text-center">
        <div class="relative mx-auto flex h-32 w-32 items-center justify-center">
          <svg class="h-full w-full -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#e2e8f0"
              stroke-width="10"
            />
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#0f766e"
              stroke-width="10"
              stroke-dasharray="301.59"
              stroke-dashoffset="24.13"
              stroke-linecap="round"
            />
          </svg>

          <div class="absolute">
            <p class="text-2xl font-semibold text-slate-900">92%</p>
            <p class="text-[10px] text-slate-400">Kehadiran</p>
          </div>
        </div>
      </div>

      <div class="space-y-4 border-t border-slate-100 pt-5">
        <div
          v-for="item in attendance"
          :key="item.label"
          class="flex items-center justify-between"
        >
          <div class="flex items-center gap-2.5">
            <span
              class="h-2.5 w-2.5 rounded-full"
              :class="item.color"
            />
            <span class="text-xs text-slate-600">
              {{ item.label }}
            </span>
          </div>

          <span class="text-xs font-semibold text-slate-800">
            {{ item.value }}
          </span>
        </div>
      </div>
    </div>
  </section>

  <!-- Bottom Section -->
  <section class="grid grid-cols-1 gap-5 xl:grid-cols-3">

    <!-- Recent Activities -->
    <div class="rounded-lg border border-slate-200 bg-white xl:col-span-2">
      <div class="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h2 class="text-sm font-semibold text-slate-900">
            Aktivitas Terbaru
          </h2>
          <p class="mt-1 text-xs text-slate-500">
            Catatan aktivitas pengguna dalam sistem.
          </p>
        </div>

        <button class="text-xs font-medium text-slate-600 hover:text-slate-900">
          Lihat semua
        </button>
      </div>

      <div class="divide-y divide-slate-100">
        <div
          v-for="activity in activities"
          :key="activity.id"
          class="flex items-start gap-3 p-4"
        >
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center
                    rounded-full bg-slate-100 text-xs font-semibold text-slate-600"
          >
            {{ activity.initial }}
          </div>

          <div class="min-w-0 flex-1">
            <p class="text-xs leading-5 text-slate-700">
              <span class="font-semibold text-slate-900">
                {{ activity.user }}
              </span>
              {{ activity.description }}
            </p>

            <p class="mt-1 text-[11px] text-slate-400">
              {{ activity.time }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Academic Information -->
    <div class="rounded-lg border border-slate-200 bg-white p-5">
      <h2 class="text-sm font-semibold text-slate-900">
        Informasi Akademik
      </h2>

      <p class="mt-1 text-xs text-slate-500">
        Tahun akademik yang sedang berjalan.
      </p>

      <div class="mt-5 rounded-lg bg-slate-50 p-4">
        <p class="text-xs text-slate-500">
          Tahun Akademik
        </p>

        <h3 class="mt-2 text-xl font-semibold text-slate-900">
          2026/2027
        </h3>

        <div class="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          <span class="text-[11px] font-medium text-emerald-700">
            Semester Ganjil
          </span>
        </div>
      </div>

      <div class="mt-5 space-y-4">
        <div>
          <p class="text-xs text-slate-400">
            Jumlah mata pelajaran
          </p>
          <p class="mt-1 text-sm font-semibold text-slate-800">
            42 Mata Pelajaran
          </p>
        </div>

        <div>
          <p class="text-xs text-slate-400">
            Jumlah tenaga pengajar
          </p>
          <p class="mt-1 text-sm font-semibold text-slate-800">
            84 Guru
          </p>
        </div>

        <div>
          <p class="text-xs text-slate-400">
            Jumlah ruangan
          </p>
          <p class="mt-1 text-sm font-semibold text-slate-800">
            40 Ruangan
          </p>
        </div>
      </div>
    </div>
  </section>
</template>