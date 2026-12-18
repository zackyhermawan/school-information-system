<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Calendar, Plus, Edit3, Trash2 } from 'lucide-vue-next'
import type { DayOfWeek, Schedule } from '../../../types/schedule'
import type { AcademicYear } from '../../../types/academic-year'
import type { ClassGroup } from '../../../types/class-group'
import type { TimeSlot } from '../../../types/time-slot'
import academicYearService from '../../../services/academic-year.service'
import classGroupService from '../../../services/class-group.service'
import timeSlotService from '../../../services/time-slot.service'
import scheduleService from '../../../services/schedule.service'
import { useRoute, useRouter } from 'vue-router'
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert'
import { getErrorMessage } from '../../../utils/errorMessage'

const route = useRoute()
const router = useRouter()

const selectedAcademicYear = ref('')
const selectedClassGroup = ref('')

const activeDay = ref('Senin')

const days: { label: string; value: DayOfWeek }[] = [
  { label: 'Senin', value: 'MONDAY' },
  { label: 'Selasa', value: 'TUESDAY' },
  { label: 'Rabu', value: 'WEDNESDAY' },
  { label: 'Kamis', value: 'THURSDAY' },
  { label: 'Jumat', value: 'FRIDAY' },
]

const academicYears = ref<AcademicYear[]>([])
const classGroups = ref<ClassGroup[]>([])
const timeSlots = ref<TimeSlot[]>([])
const schedules = ref<Schedule[]>([])

const isLoadingAcademicYears = ref(false)
const isLoadingClassGroups = ref(false)
const isLoadingTimeSlots = ref(false)
const isLoadingSchedules = ref(false)
const isRestoringFilters = ref(false)

const errorMessage = ref('')


const fetchAcademicYears = async () => {
  try {
    isLoadingAcademicYears.value = true

    const response = await academicYearService.getAcademicYears({})

    academicYears.value = response.data
  } catch (error) {
    console.error('Gagal mengambil tahun akademik:', error)
  } finally {
    isLoadingAcademicYears.value = false
  }
}

const fetchClassGroups = async () => {
  if (!selectedAcademicYear.value) return

  try {
    isLoadingClassGroups.value = true

    const response = await classGroupService.getClassGroups({
      academicYearId: selectedAcademicYear.value,
    })

    classGroups.value = response.data
  } catch (error) {
    console.error('Gagal mengambil data kelas:', error)
  } finally {
    isLoadingClassGroups.value = false
  }
}

const fetchTimeSlots = async () => {
  try {
    isLoadingTimeSlots.value = true

    const response = await timeSlotService.getTimeSlots()

    timeSlots.value = response.data
  } catch (error) {
    console.error('Gagal mengambil data jam pelajaran:', error)
  } finally {
    isLoadingTimeSlots.value = false
  }
}

const fetchSchedules = async () => {
  if (!selectedClassGroup.value) {
    schedules.value = []
    return
  }

  try {
    isLoadingSchedules.value = true
    errorMessage.value = ''

    const response = await scheduleService.getSchedulesByClassGroup({
      classGroupId: selectedClassGroup.value,
    })

    schedules.value = response.data
  } catch (error) {
    errorMessage.value = 'Gagal mengambil jadwal pelajaran.'
    console.error(error)
  } finally {
    isLoadingSchedules.value = false
  }
}

const handleDelete = async (schedule: Schedule) => {
  const confirmed = await alertConfirm(`Jadwal pelajaran ini akan dihapus. Apakah kamu yakin?`)

  if (!confirmed.isConfirmed) return

  try {
    await scheduleService.deleteSchedule(schedule.id)

    await fetchSchedules()

    alertSuccess('Jadwal pelajaran berhasil dihapus.')
  } catch (error: any) {
    alertError(getErrorMessage(error))
  }
}

const activeDayValue = computed(() => {
  return days.find(day => day.label === activeDay.value)?.value
})

const filteredSchedulesForClassAndDay = computed(() => {
  if (!selectedClassGroup.value || !activeDayValue.value) {
    return []
  }

  return schedules.value.filter(schedule => schedule.dayOfWeek === activeDayValue.value)
})

const getScheduleByTimeSlot = (timeSlotId: string) => {
  return filteredSchedulesForClassAndDay.value.find(schedule => schedule.timeSlotId === timeSlotId)
}

const goToCreate = (slot: TimeSlot) => {
  router.push({
    name: 'admin-schedule-create',
    query: {
      academicYearId: selectedAcademicYear.value,
      classGroupId: selectedClassGroup.value,
      dayOfWeek: activeDayValue.value,
      timeSlotId: slot.id,
    },
  })
}

const goToEdit = (schedule: Schedule) => {
  router.push({
    name: 'admin-schedule-edit',
    params: {
      id: schedule.id,
    },
    query: {
      academicYearId: selectedAcademicYear.value,
      classGroupId: selectedClassGroup.value,
      dayOfWeek: schedule.dayOfWeek,
      timeSlotId: schedule.timeSlotId,
    },
  })
}

watch(selectedAcademicYear, async (academicYearId) => {
  if (isRestoringFilters.value) return

  selectedClassGroup.value = ''
  classGroups.value = []
  schedules.value = []

  if (!academicYearId) return

  await fetchClassGroups()
})

watch(selectedClassGroup, async (classGroupId) => {
  if (isRestoringFilters.value) return

  schedules.value = []

  if (!classGroupId) return

  await fetchSchedules()
})

onMounted(async () => {
  isRestoringFilters.value = true

  await Promise.all([
    fetchAcademicYears(),
    fetchTimeSlots(),
  ])

  const queryAcademicYearId = route.query.academicYearId as string
  const queryClassGroupId = route.query.classGroupId as string
  const queryDay = route.query.day as DayOfWeek

  if (queryAcademicYearId) {
    selectedAcademicYear.value = queryAcademicYearId

    await fetchClassGroups()
  }

  if (queryClassGroupId) {
    selectedClassGroup.value = queryClassGroupId
  }

  if (queryDay) {
    activeDay.value = days.find(day => day.value === queryDay)?.label || 'Senin'
  }

  if (queryClassGroupId) {
    await fetchSchedules()
  }

  isRestoringFilters.value = false
})
</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Penjadwalan
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Atur jadwal pelajaran mingguan per rombongan belajar berdasarkan tahun akademik.
      </p>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-xs font-medium text-slate-700 mb-1.5">1. Pilih Tahun Akademik</label>
        <select v-model="selectedAcademicYear" :disabled="isLoadingAcademicYears" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer" >
          <option value="" disabled>
            {{ isLoadingAcademicYears ? 'Memuat tahun akademik...' : 'Pilih tahun akademik' }}
          </option>
          <option v-for="ay in academicYears" :key="ay.id" :value="ay.id">
            T.A {{ ay.name }} {{ ay.isActive ? '(Aktif)' : '' }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-700 mb-1.5">2. Pilih Rombongan Belajar (Kelas)</label>
        <select v-model="selectedClassGroup" :disabled="!selectedAcademicYear || isLoadingClassGroups" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer">
          <option value="" disabled>
            {{ !selectedAcademicYear ? '-- Pilih Tahun Akademik Terlebih Dahulu --' : isLoadingClassGroups ? 'Memuat daftar kelas...' : '-- Pilih Kelas --' }}
          </option>
          <option v-for="cls in classGroups" :key="cls.id" :value="cls.id">{{ cls.name }} ({{ cls.gradeLevel }})</option>
        </select>
      </div>
    </div>
  </section>

  <section v-if="!selectedClassGroup" class="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
    <Calendar class="mx-auto h-12 w-12 text-slate-300 mb-3" />
    <h3 class="text-sm font-semibold text-slate-700">Belum ada kelas yang dipilih</h3>
    <p class="mt-1 text-xs text-slate-400">Silakan pilih Tahun Akademik dan Rombongan Belajar terlebih dahulu pada filter di atas untuk mengelola jadwal.</p>
  </section>

  <section v-else class="space-y-4">
    <div class="flex border-b border-slate-200 gap-2 bg-white px-4 pt-3 rounded-t-lg border-x border-t">
      <button v-for="day in days" :key="day.value" @click="activeDay = day.label" :class="[activeDay === day.label ? 'border-slate-900 text-slate-900 font-semibold bg-slate-50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50', 'px-4 py-2.5 border-b-2 text-xs transition-all cursor-pointer rounded-t-md']">
        {{ day.label }}
      </button>
    </div>

    <div class="rounded-b-lg rounded-tr-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">
          Jadwal Pelajaran Hari {{ activeDay }}
        </h3>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
            <tr>
              <th scope="col" class="py-3.5 pl-5 pr-3">Jam ke- / Sesi</th>
              <th scope="col" class="px-3 py-3.5">Waktu</th>
              <th scope="col" class="px-3 py-3.5">Pelajaran & Guru Pengampu</th>
              <th scope="col" class="px-3 py-3.5">Ruangan</th>
              <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-for="slot in timeSlots" :key="slot.id" class="hover:bg-slate-50 transition-colors">
              <td class="py-3.5 pl-5 pr-3 font-semibold text-slate-900">
                {{ slot.name }}

                <span v-if="slot.isBreak" class="ml-2 inline-flex items-center rounded bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200">
                  Istirahat
                </span>
              </td>

              <td class="px-3 py-3.5 font-mono text-slate-600">
                {{ slot.startTime }} - {{ slot.endTime }} WIB
              </td>

              <template v-if="slot.isBreak">
                <td colspan="2" class="px-3 py-3.5 italic text-slate-400 font-medium">
                  Waktu Istirahat & Relaksasi Siswa
                </td>

                <td class="py-3.5 pl-3 pr-5 text-right">-</td>
              </template>

              <template v-else>
                <template v-if="getScheduleByTimeSlot(slot.id)">
                  <td class="px-3 py-3.5">
                    <div class="font-semibold text-slate-800">
                      {{ getScheduleByTimeSlot(slot.id)?.teachingAssignment.subject.name }}
                    </div>

                    <div class="mt-0.5 text-[11px] text-slate-500">
                      {{ getScheduleByTimeSlot(slot.id)?.teachingAssignment.teacher.user.name }}
                      <template v-if="getScheduleByTimeSlot(slot.id)?.teachingAssignment.teacher.academicDegree">
                        , {{ getScheduleByTimeSlot(slot.id)?.teachingAssignment.teacher.academicDegree }}
                      </template>
                    </div>
                  </td>

                  <td class="px-3 py-3.5 text-slate-600">
                    {{ getScheduleByTimeSlot(slot.id)?.room.name }}
                  </td>

                  <td class="py-3.5 pl-3 pr-5 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      <button type="button" title="Edit Jadwal" @click="goToEdit(getScheduleByTimeSlot(slot.id)!)" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                        <Edit3 class="h-4 w-4" />
                      </button>

                      <button type="button" title="Hapus Jadwal" @click="handleDelete(getScheduleByTimeSlot(slot.id)!)" class="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer">
                        <Trash2 class="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </template>

                <template v-else>
                  <td colspan="2" class="px-3 py-3.5 text-slate-400 italic">
                    Belum ada jadwal diatur
                  </td>

                  <td class="py-3.5 pl-3 pr-5 text-right">
                    <button type="button" @click="goToCreate(slot)" class="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-slate-800 transition-all cursor-pointer">
                      <Plus class="h-3 w-3" />
                      Atur Jadwal
                    </button>
                  </td>
                </template>
              </template>
            </tr>

            <tr v-if="!isLoadingTimeSlots && timeSlots.length === 0">
              <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                Belum ada data jam pelajaran.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>