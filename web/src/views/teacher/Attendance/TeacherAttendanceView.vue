<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Calendar,
  Clock,
  UserCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye
} from 'lucide-vue-next'
import type { TeacherWeeklyScheduleTodayResponse } from '../../../types/schedule'
import scheduleService from '../../../services/schedule.service'
import { formatDate } from '../../../utils/formatDate'

const router = useRouter()
const route = useRoute()

const scheduleToday = ref<TeacherWeeklyScheduleTodayResponse | null>(null)
const isLoadingSchedule = ref(false)

const fetchScheduleToday = async () => {
  isLoadingSchedule.value = true

  try {
    const result = await scheduleService.getSchedulesTodayByTeacher()
    scheduleToday.value = result.data
  } catch (error) {
    console.log(error)
  } finally {
    isLoadingSchedule.value = false
  }
}

const totalSchedules = computed(() => scheduleToday.value?.lessons.length)
const filledCount = computed(() => scheduleToday.value?.lessons.filter((s) => s.attendanceSession).length)
const date = computed(() => scheduleToday.value?.date)

const goToCreate = (schedule: TeacherWeeklyScheduleTodayResponse['lessons'][number]) => {
  router.push({
    name: 'teacher-attendance-create',
    query: {
      classGroupId: schedule.classGroup.id,
      teachingAssignmentId: schedule.teachingAssignmentId,
      classGroupName: schedule.classGroup.name,
      subjectName: schedule.subject.name,
      roomName: schedule.timeSlots
        .map((item) => item.room.name)
        .filter((value, index, self) => self.indexOf(value) === index)
        .join(', '),
      date: date.value
    }
  })
}

const goToEdit = (schedule: TeacherWeeklyScheduleTodayResponse['lessons'][number]) => {
  router.push({
    name: 'teacher-attendance-edit',
    params: { 
      id: schedule.attendanceSession.id
     },
     query: {
      classGroupId: schedule.classGroup.id,
      teachingAssignmentId: schedule.teachingAssignmentId,
      classGroupName: schedule.classGroup.name,
      subjectName: schedule.subject.name,
      roomName: schedule.timeSlots
        .map((item) => item.room.name)
        .filter((value, index, self) => self.indexOf(value) === index)
        .join(', '),
      date: date.value
     }
  }) 
}

onMounted(() => {
  fetchScheduleToday()
})
</script>

<template>
    <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          Input Presensi Harian
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Pilih jadwal mengajar hari ini untuk mencatat atau meninjau presensi siswa.
        </p>
      </div>
    </section>

    <section class="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div class="flex items-start gap-3">
          <div class="rounded-lg bg-slate-100 p-2 text-slate-600 shrink-0">
            <Calendar class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Hari & Tanggal</p>
            <p class="mt-0.5 text-sm font-semibold text-slate-900">
              {{ formatDate(scheduleToday?.date) }}
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3">
          <div class="rounded-lg bg-slate-100 p-2 text-slate-600 shrink-0">
            <BookOpen class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Jadwal Hari Ini</p>
            <p class="mt-0.5 text-sm font-semibold text-slate-900">
              {{ totalSchedules }} Sesi Mengajar
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3">
          <div class="rounded-lg bg-teal-50 p-2 text-teal-700 border border-teal-100 shrink-0">
            <CheckCircle2 class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Presensi Terisi</p>
            <p class="mt-0.5 text-sm font-semibold text-slate-900">
              {{ filledCount }} / {{ totalSchedules }} Sesi Selesai
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="mt-6 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-900">
          Jadwal Mengajar
        </h2>
        <span class="text-xs text-slate-500">
          {{ formatDate(scheduleToday?.date) }}
        </span>
      </div>

      <div v-if="isLoadingSchedule">
        <td colspan="6" class="px-5 py-10 text-center text-slate-500">Memuat data...</td>
      </div>

      <div v-if="scheduleToday?.lessons.length === 0" class="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-xs text-slate-500">
        Tidak ada jadwal mengajar untuk hari ini.
      </div>

      <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
        <div v-for="schedule in scheduleToday?.lessons" :key="schedule.teachingAssignmentId" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300 transition-colors">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h3 class="text-base font-bold tracking-tight text-slate-900">
                {{ schedule.subject.name }} — {{ schedule.classGroup.name }}
              </h3>
              <p v-for="item in schedule.timeSlots" class="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
                <Clock class="h-3.5 w-3.5 text-slate-400" />
                <span>{{ item.timeSlot.startTime }} - {{ item.timeSlot.endTime }}</span>
                <span>·</span>
                <span>{{ item.room.name }}</span>
              </p>
            </div>

            <span v-if="schedule.attendanceSession" class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200 shrink-0">
              Sudah diisi
            </span>
            <span v-else class="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200 shrink-0">
              Belum diisi
            </span>
          </div>

          <div class="mt-4">
            <button v-if="!schedule.attendanceSession" @click="goToCreate(schedule)" type="button" class="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-all cursor-pointer">
              <ClipboardCheck class="h-4 w-4" />
              Isi Presensi
            </button>

            <button v-else @click="goToEdit(schedule)" type="button" class="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-all cursor-pointer">
              <Eye class="h-4 w-4 text-slate-500" />
              Lihat Detail Presensi
            </button>
          </div>
        </div>
      </div>
    </section>
</template>