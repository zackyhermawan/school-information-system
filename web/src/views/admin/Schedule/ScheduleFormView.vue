<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CalendarDays, Clock, BookOpen, DoorOpen, Save } from 'lucide-vue-next'
import type { DayOfWeek, Schedule } from '../../../types/schedule'
import type { TimeSlot } from '../../../types/time-slot'
import type { ClassGroup } from '../../../types/class-group'
import type { TeachingAssignment } from '../../../types/teaching-assignment'
import type { Room } from '../../../types/room'
import classGroupService from '../../../services/class-group.service'
import teachingAssignmentService from '../../../services/teaching-assignment.service'
import roomService from '../../../services/room.service'
import scheduleService from '../../../services/schedule.service'
import timeSlotService from '../../../services/time-slot.service'
import { getErrorMessage } from '../../../utils/errorMessage'
import { alertSuccess } from '../../../utils/alert'

const route = useRoute()
const router = useRouter()

const isEditMode = computed(() => Boolean(route.params.id))
const scheduleId = computed(() => String(route.params.id || ''))

const academicYearId = computed(() => String(route.query.academicYearId || ''))
const classGroupId = computed(() => String(route.query.classGroupId || ''))
const dayOfWeek = computed(() => String(route.query.dayOfWeek || '') as DayOfWeek)
const timeSlotId = computed(() => String(route.query.timeSlotId || ''))

const days: Record<DayOfWeek, string> = {
  MONDAY: 'Senin',
  TUESDAY: 'Selasa',
  WEDNESDAY: 'Rabu',
  THURSDAY: 'Kamis',
  FRIDAY: 'Jumat',
  SATURDAY: 'Sabtu',
  SUNDAY: 'Minggu',
}

const timeSlot = ref<TimeSlot | null>(null)
const classGroup = ref<ClassGroup | null>(null)
const assignments = ref<TeachingAssignment[]>([])
const rooms = ref<Room[]>([])

const schedule = ref<Schedule | null>(null)

const isLoadingSchedule = ref(false)
const isLoadingTimeSlot = ref(false)
const isLoadingClassGroup = ref(false)
const isLoadingAssignments = ref(false)
const isLoadingRooms = ref(false)
const isLoading = computed(() => {
  return (
    isLoadingSchedule.value ||
    isLoadingTimeSlot.value ||
    isLoadingClassGroup.value ||
    isLoadingAssignments.value ||
    isLoadingRooms.value
  )
})

const isSubmitting = ref(false)
const errorMessage = ref('')

const form = ref({
  teachingAssignmentId: '',
  roomId: '',
})

const selectedAssignment = computed(() => assignments.value.find(item => item.id === form.value.teachingAssignmentId))

const selectedRoom = computed(() => rooms.value.find(item => item.id === form.value.roomId))

const returnToSchedule = () => {
  router.push({
    name: 'admin-schedules',
    query: {
      academicYearId: academicYearId.value,
      classGroupId: classGroupId.value,
      day: dayOfWeek.value,
    },
  })
}

const fetchClassGroup = async () => {
  if (!academicYearId.value || !classGroupId.value) return

  try {
    isLoadingClassGroup.value = true

    const response = await classGroupService.getClassGroups({
      academicYearId: academicYearId.value,
    })

    classGroup.value = response.data.find(item => item.id === classGroupId.value) ?? null
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Gagal mengambil data kelas.'
  } finally {
    isLoadingClassGroup.value = false
  }
}

const fetchTimeSlot = async () => {
  try {
    isLoadingTimeSlot.value = true

    const response = await timeSlotService.getTimeSlots()

    const selectedTimeSlotId = isEditMode.value ? schedule.value?.timeSlotId : timeSlotId.value

    timeSlot.value = response.data.find(slot => slot.id === selectedTimeSlotId) ?? null

    if (!timeSlot.value) {
      errorMessage.value = 'Data jam pelajaran tidak ditemukan.'
    }
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoadingTimeSlot.value = false
  }
}

const fetchTeachingAssignments = async () => {
  if (!classGroupId.value) return

  try {
    isLoadingAssignments.value = true

    const response = await teachingAssignmentService.getTeachingAssignmentByClass(classGroupId.value)

    assignments.value = response.data
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoadingAssignments.value = false
  }
}

const fetchRooms = async () => {
  try {
    isLoadingRooms.value = true

    const response = await roomService.getRooms()

    rooms.value = response.data.filter(room => room.isActive)
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoadingRooms.value = false
  }
}

const fetchSchedule = async () => {
  if (!isEditMode.value) return

  try {
    isLoadingSchedule.value = true

    const response = await scheduleService.getScheduleById(scheduleId.value)

    schedule.value = response.data

    form.value.teachingAssignmentId = response.data.teachingAssignmentId
    form.value.roomId = response.data.roomId
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoadingSchedule.value = false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''

  if (!form.value.teachingAssignmentId) {
    errorMessage.value = 'Guru/mata pelajaran wajib dipilih.'
    return
  }

  if (!form.value.roomId) {
    errorMessage.value = 'Ruangan wajib dipilih.'
    return
  }

  try {
    isSubmitting.value = true

    if (isEditMode.value) {
      await scheduleService.updateSchedule(scheduleId.value, {
        teachingAssignmentId: form.value.teachingAssignmentId,
        roomId: form.value.roomId,
      })

      await alertSuccess('Berhasil memperbarui jadwal')
    } else {
      await scheduleService.createSchedule({
        dayOfWeek: dayOfWeek.value,
        timeSlotId: timeSlotId.value,
        teachingAssignmentId: form.value.teachingAssignmentId,
        roomId: form.value.roomId,
      })

      await alertSuccess('Berhasil mengatur jadwal baru')
    }

    returnToSchedule()
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  if (isEditMode.value) {
    await fetchSchedule()
  }

  await Promise.all([
    fetchTimeSlot(),
    fetchClassGroup(),
    fetchTeachingAssignments(),
    fetchRooms(),
  ])
})
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          {{ isEditMode ? 'Edit Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          {{ isEditMode ? 'Perbarui guru pengampu atau ruangan pada jadwal pelajaran.' : 'Atur guru pengampu dan ruangan untuk slot jadwal pelajaran.' }}
        </p>
      </div>

      <div>
        <button type="button" @click="returnToSchedule" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
          <ArrowLeft class="h-4 w-4" />
          Kembali ke Daftar
        </button>
      </div>
    </div>

    <section class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 class="text-sm font-semibold text-slate-800">
        Informasi Jadwal
      </h2>

      <div v-if="isLoading" class="mt-4 text-xs text-slate-400">
        Memuat informasi jadwal...
      </div>

      <div v-else class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <CalendarDays class="h-4 w-4" />
            Kelas
          </div>
          <p class="mt-1 text-sm font-medium text-slate-800">
            {{ classGroup?.name || '-' }}
          </p>
        </div>

        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <CalendarDays class="h-4 w-4" />
            Hari
          </div>
          <p class="mt-1 text-sm font-medium text-slate-800">
            {{ isEditMode ? days[dayOfWeek] || '-' : days[dayOfWeek] || '-' }}
          </p>
        </div>

        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <Clock class="h-4 w-4" />
            Jam Pelajaran
          </div>
          <p class="mt-1 text-sm font-medium text-slate-800">
            {{ timeSlot?.name || '-' }}
          </p>
          <p v-if="timeSlot" class="mt-0.5 text-xs text-slate-500">
            {{ timeSlot.startTime }} - {{ timeSlot.endTime }} WIB
          </p>
        </div>
      </div>
    </section>

    <section class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 class="text-sm font-semibold text-slate-800">
        Pengaturan Jadwal
      </h2>

      <div v-if="isLoading" class="py-10 text-center text-xs text-slate-400">
        Memuat data formulir...
      </div>

      <form v-else @submit.prevent="handleSubmit" class="mt-5 space-y-5">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Guru pengampu dan mata pelajaran <span class="text-red-500">*</span>
          </label>

          <select v-model="form.teachingAssignmentId" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-none">
            <option value="" disabled>
              Pilih guru pengampu dan mata pelajaran
            </option>

            <option v-for="assignment in assignments" :key="assignment.id" :value="assignment.id">
              {{ assignment.subject.code }} - {{ assignment.subject.name }}
              ({{ assignment.teacher.user.name }}{{ assignment.teacher.academicDegree ? `, ${assignment.teacher.academicDegree}` : '' }})
            </option>
          </select>

          <p v-if="assignments.length === 0" class="mt-1.5 text-xs text-amber-600">
            Belum ada teaching assignment untuk kelas ini.
          </p>

          <div v-if="selectedAssignment" class="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p>
              <span class="font-medium">Mata pelajaran:</span>
              {{ selectedAssignment.subject.name }}
            </p>
            <p class="mt-1">
              <span class="font-medium">Guru:</span>
              {{ selectedAssignment.teacher.user.name }}
            </p>
          </div>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Ruangan
            <span class="text-rose-500">*</span>
          </label>

          <select v-model="form.roomId" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-none">
            <option value="" disabled>
              Pilih ruangan
            </option>

            <option v-for="room in rooms" :key="room.id" :value="room.id">
              {{ room.code }} - {{ room.name }}
            </option>
          </select>

          <p v-if="rooms.length === 0" class="mt-1.5 text-xs text-amber-600">
            Belum ada ruangan aktif yang tersedia.
          </p>

          <div v-if="selectedRoom" class="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p>
              <span class="font-medium">Kode ruangan:</span>
              {{ selectedRoom.code }}
            </p>
            <p class="mt-1">
              <span class="font-medium">Jenis:</span>
              {{ selectedRoom.type }}
            </p>
          </div>
        </div>

        <div v-if="errorMessage" class="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {{ errorMessage }}
        </div>

        <div class="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button type="button" @click="returnToSchedule" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            Batal
          </button>

          <button type="submit" :disabled="isSubmitting || assignments.length === 0 || rooms.length === 0" class="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors">
            <Save class="h-4 w-4" />
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan Jadwal' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>
