<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Calendar, BookOpen, UserCheck, Users } from 'lucide-vue-next'
import type { AttendanceSessionDetail } from '../../../types/attendance'
import attendanceSessionService from '../../../services/attendance.service'
import { getErrorMessage } from '../../../utils/errorMessage'
import { statusLabel } from '../../../utils/StatusAttendanceLabel'
import { formatDate } from '../../../utils/formatDate'

const route = useRoute()
const router = useRouter()

const session = ref<AttendanceSessionDetail | null>(null)
const sessionId = computed(() => String(route.params.id));
const isLoading = ref(false)

const fetchSessionDetail = async () => {
  if (!sessionId.value) {
    return
  }

  isLoading.value = true

  try {

    const result = await attendanceSessionService.getAttendanceSessionById(sessionId.value)
    session.value = result.data
  } catch (error) {
    console.error(getErrorMessage(error))
  } finally {
    isLoading.value = false
  }
}

const badgeClass = (status: string) => {
  switch (status) {
    case 'PRESENT':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'LATE':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'SICK':
      return 'bg-sky-50 text-sky-700 border-sky-200'
    case 'PERMITTED':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200'
    case 'ALPHA':
      return 'bg-rose-50 text-rose-700 border-rose-200'
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200'
  }
}

const goBack = () => {
  router.push({
    name: 'teacher-attendance-history'
  })
}

onMounted(() => {
  fetchSessionDetail()
})
</script>

<template>
    <section class="space-y-4">
      <button @click="goBack()" class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
        <ArrowLeft class="h-4 w-4" />
        Kembali ke Riwayat Presensi
      </button>

      <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <h1 class="text-xl font-bold tracking-tight text-slate-900">
              Kelas {{ session?.classGroup.name }}
            </h1>
            <span class="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 border border-teal-200">
              {{ session?.subject.name }}
            </span>
          </div>

          <div class="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span class="inline-flex items-center gap-1.5">
              <BookOpen class="h-3.5 w-3.5 text-slate-400" />
              Mapel: <strong class="text-slate-700">{{ session?.subject.name }}</strong>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <UserCheck class="h-3.5 w-3.5 text-slate-400" />
              Pencatat: <strong class="text-slate-700">{{ session?.recordedBy }}</strong>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Calendar class="h-3.5 w-3.5 text-slate-400" />
              Tanggal: <strong class="text-slate-700">{{ formatDate(session?.date) }}</strong>
            </span>
          </div>
        </div>

        <div class="text-left sm:text-right">
          <p class="text-xs text-slate-400">Total Siswa</p>
          <p class="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5 mt-0.5">
            <Users class="h-4 w-4 text-slate-500" />
            {{ session?.records.length }} Siswa
          </p>
        </div>
      </div>
    </section>

    <section class="mt-6 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
            <tr>
              <th scope="col" class="py-3.5 pl-5 pr-3">No</th>
              <th scope="col" class="px-3 py-3.5">Nama Siswa</th>
              <th scope="col" class="px-3 py-3.5">NISN</th>
              <th scope="col" class="px-3 py-3.5">Status Kehadiran</th>
              <th scope="col" class="py-3.5 pl-3 pr-5">Catatan</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-slate-700">
            
            <tr v-for="(record, idx) in session?.records" :key="record.studentEnrollmentId" class="hover:bg-slate-50/80 transition-colors">
              <td class="py-3.5 pl-5 pr-3 font-mono text-slate-400">{{ idx + 1 }}</td>
              <td class="px-3 py-3.5 font-medium text-slate-900">{{ record.student.name }}</td>
              <td class="px-3 py-3.5 font-mono text-slate-500">{{ record.student.username }}</td>
              <td class="px-3 py-3.5">
                <span :class="badgeClass(record.status)" class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold">
                  {{ statusLabel(record.status) }}
                </span>
              </td>
              <td class="py-3.5 pl-3 pr-5 text-slate-500">{{ record.notes ?? "-"}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
</template>