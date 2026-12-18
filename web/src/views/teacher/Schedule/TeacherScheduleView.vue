
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { CalendarDays, Clock, DoorOpen, BookOpen, School } from 'lucide-vue-next'
import type { DayOfWeek, ScheduleForTeacher } from '../../../types/schedule'
import scheduleService from '../../../services/schedule.service'
import { formatDate } from '../../../utils/formatDate'

const dayOrder: { key: DayOfWeek; label: string }[] = [
  { key: 'MONDAY', label: 'Senin' },
  { key: 'TUESDAY', label: 'Selasa' },
  { key: 'WEDNESDAY', label: 'Rabu' },
  { key: 'THURSDAY', label: 'Kamis' },
  { key: 'FRIDAY', label: 'Jumat' },
  { key: 'SATURDAY', label: 'Sabtu' },
  { key: 'SUNDAY', label: 'Minggu' }
]

const selectedDay = ref<DayOfWeek>('MONDAY')
const weeklySchedule = ref<ScheduleForTeacher[]>([])

const isLoading = ref(false)
const errorMessage = ref('')

const fetchSchedules = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const result = await scheduleService.getSchedulesByTeacher()

    weeklySchedule.value = result.data?.days ?? []

    if (result.data?.dayOfWeek) {
      selectedDay.value = result.data.dayOfWeek
    }
  } catch (error) {
    console.error('Gagal mengambil jadwal mengajar:', error)
    errorMessage.value = 'Jadwal mengajar gagal dimuat. Silakan coba lagi.'
    weeklySchedule.value = []
  } finally {
    isLoading.value = false
  }
}

const orderedTabs = computed(() => {
  return dayOrder.map((day) => {
    const found = weeklySchedule.value.find(
      (item) => item.dayOfWeek === day.key
    )

    const lessons = found?.lessons ?? []

    const slotCount = lessons.reduce(
      (total, lesson) => total + lesson.timeSlots.length,
      0
    )

    return {
      ...day,
      lessons,
      slotCount
    }
  })
})

const activeDayData = computed(() => {
  return orderedTabs.value.find(
    (tab) => tab.key === selectedDay.value
  ) ?? orderedTabs.value[0]
})

onMounted(fetchSchedules)
</script>


<template>
    <section class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          Jadwal Mengajar
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Daftar jadwal kelas, mata pelajaran, slot waktu, dan ruangan mengajar per hari.
        </p>
      </div>
    </section>

    <section class="mt-6 border-b border-slate-200 overflow-x-auto">
      <div class="flex items-center gap-2 min-w-max">
        <button v-for="tab in orderedTabs" :key="tab.key" @click="selectedDay = tab.key" type="button" :class="[selectedDay === tab.key ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800', 'pb-3 px-2.5 border-b-2 text-xs transition-all inline-flex items-center gap-2 cursor-pointer']">
          <span>{{ tab.label }}</span>
          <span :class="[tab.slotCount > 0 ? selectedDay === tab.key ? 'bg-teal-500/15 text-teal-700 border border-teal-500/30' : 'bg-slate-100 text-slate-700' : 'bg-slate-50 text-slate-400', 'rounded-full px-2 py-0.5 text-[10px] font-semibold']">
            {{ tab.slotCount }}
          </span>
        </button>
      </div>
    </section>

    <section class="mt-6 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-900">
          Jadwal Hari {{ activeDayData.label }}
        </h2>
        <span class="text-xs text-slate-500">
          {{ activeDayData.lessons.length }} Mata Pelajaran
        </span>
      </div>

      <div v-if="activeDayData.lessons.length === 0" class="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-xs text-slate-500">
        Tidak ada jadwal mengajar pada hari {{ activeDayData.label }}.
      </div>

      <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="lesson in activeDayData.lessons" :key="lesson.teachingAssignmentId" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <BookOpen class="h-4 w-4 text-teal-600 shrink-0"/>
                <h3 class="text-base font-bold text-slate-900">
                  {{ lesson.subject.name }}
                </h3>
                <span class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {{ lesson.subject.code }}
                </span>
              </div>
              <p class="mt-1 text-xs text-slate-500 inline-flex items-center gap-1.5">
                <School class="h-3.5 w-3.5 text-slate-400"/>
                <span>Kelas <strong class="text-slate-800">{{ lesson.classGroup.name }}</strong> (Tingkat {{ lesson.classGroup.gradeLevel }})</span>
              </p>
            </div>

            <span class="self-start rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700 border border-teal-200">
              {{ lesson.timeSlots.length }} Slot Waktu
            </span>
          </div>

          <div class="divide-y divide-slate-100 rounded-lg border border-slate-100 bg-slate-50/70">
            <div v-for="slotItem in lesson.timeSlots" :key="slotItem.scheduleId" class="flex flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-center gap-3">
                <span class="font-semibold text-slate-800 min-w-20">
                  {{ slotItem.timeSlot.name }}
                </span>
                <span class="inline-flex items-center gap-1.5 text-slate-600">
                  <Clock class="h-3.5 w-3.5 text-slate-400"/>
                  {{ slotItem.timeSlot.startTime }} - {{ slotItem.timeSlot.endTime }}
                </span>
              </div>

              <div class="inline-flex items-center gap-1.5 text-slate-700">
                <DoorOpen class="h-3.5 w-3.5 text-slate-400"/>
                <span>Ruang <strong class="font-semibold">{{ slotItem.room.name }}</strong></span>
                <span class="text-[11px] text-slate-400">({{ slotItem.room.code }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
</template>