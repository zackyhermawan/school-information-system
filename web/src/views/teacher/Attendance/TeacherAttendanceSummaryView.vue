<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  RotateCcw,
  UserCheck,
  Users,
  Calendar
} from 'lucide-vue-next'
import { getErrorMessage } from '../../../utils/errorMessage'
import attendanceService from '../../../services/attendance.service'
import type { AttendanceRecap, AttendanceRecapQuery } from '../../../types/attendance'
import classGroupService from '../../../services/class-group.service'
import type { ClassGroup, ClassGroupQuery } from '../../../types/class-group'
import academicYearService from '../../../services/academic-year.service'
import type { AcademicQuery, AcademicYear } from '../../../types/academic-year'

const AttendanceSummary = ref<AttendanceRecap | null>(null)
const isLoadingAttendanceSummary = ref(false)
const errorMessage = ref('')
const isLoading = computed(() => {
  return isLoadingAttendanceSummary.value || isLoadingAcademicYears.value || isLoadingClassGroups.value
})

const academicYears = ref<AcademicYear[]>([])
const isLoadingAcademicYears = ref(false)
const selectedAcademicYearId = ref('')

const classGroups = ref<ClassGroup[]>([])
const isLoadingClassGroups = ref(false)
const selectedClassGroupId = ref('')

const fetchAcademicYears = async () => {
  isLoadingAcademicYears.value = true
  errorMessage.value = ''
  try {
    const params: AcademicQuery = {} 
    const result = await academicYearService.getAcademicYears(params)
    academicYears.value = result.data

    const activeAcademicYear = academicYears.value.find((ay) => ay.isActive === true)
    if (activeAcademicYear) {
      selectedAcademicYearId.value = activeAcademicYear.id
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
    console.error(errorMessage.value)
  } finally {
    isLoadingAcademicYears.value = false
  }
}

const fetchClassGroups = async () => {
  isLoadingClassGroups.value = true

  try {
    const result = await classGroupService.getTeacherClassGroups(
      selectedAcademicYearId.value || undefined
    )

    classGroups.value = result.data

    if (result.data.length > 0 && !result.data.some((cls) => cls.id === selectedClassGroupId.value)) {
      selectedClassGroupId.value = result.data[0].id
    } else if (result.data.length === 0) {
      selectedClassGroupId.value = ''
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
    console.error(errorMessage.value)
    classGroups.value = []
    selectedClassGroupId.value = ''
  } finally {
    isLoadingClassGroups.value = false
  }
}

const fetchAttendanceSummary = async () => {
  if (!selectedAcademicYearId.value || !selectedClassGroupId.value) {
    AttendanceSummary.value = null
    return
  }

  isLoadingAttendanceSummary.value = true
  errorMessage.value = ''
  AttendanceSummary.value = null

  try {
    const params: AttendanceRecapQuery = {
      academicYearId: selectedAcademicYearId.value,
      classGroupId: selectedClassGroupId.value
    }

    const result = await attendanceService.getAttendanceSummary(params)
    AttendanceSummary.value = result.data

  } catch (error) {
    AttendanceSummary.value = null
    errorMessage.value = getErrorMessage(error)
    console.error(errorMessage.value)
  } finally {
    isLoadingAttendanceSummary.value = false
  }
}

watch(selectedAcademicYearId, async () => {
  selectedClassGroupId.value = ''

  await fetchClassGroups()
  await fetchAttendanceSummary()
})

watch(selectedClassGroupId, () => {
  fetchAttendanceSummary()
})

onMounted(async () => {
  await fetchAcademicYears()

  await fetchClassGroups()

  await fetchAttendanceSummary()
})
</script>

<template>
    <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          Rekap Presensi
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Rekapitulasi kehadiran siswa per kelas berdasarkan tahun ajaran, rombongan belajar, dan rentang tanggal.
        </p>
      </div>
    </section>

    <section class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-1 lg:grid-cols-2">
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Tahun Ajaran</label>
          <select v-model="selectedAcademicYearId" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
            <option value="" disabled>-- Pilih Tahun Ajaran --</option>
            <option v-for="ay in academicYears" :key="ay.id" :value="ay.id">
              T.A {{ ay.name }} {{ ay.isActive ? '(Aktif)' : '' }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Kelas</label>
          <select v-model="selectedClassGroupId" :disabled="!selectedAcademicYearId" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer">
            <option value="" disabled>-- Pilih Kelas --</option>
            <option v-for="cls in classGroups" :key="cls.id" :value="cls.id">
              {{ cls.name }}
            </option>
          </select>
        </div>
      </div>
    </section>

    <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
      {{ errorMessage }}
    </div>

    <div v-if="isLoading" class="flex flex-col items-center justify-center py-12">
      <div class="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-slate-600"></div>
      <p class="mt-3 text-sm text-slate-500">
        Sedang memuat data rekap presensi...
      </p>
    </div>

    <section v-else-if="AttendanceSummary" class="mt-6 space-y-5">
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <h2 class="text-base font-bold text-slate-900">
              Kelas {{ AttendanceSummary.classGroup.name }}
            </h2>

            <span class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              Tingkat {{ AttendanceSummary.classGroup.gradeLevel }}
            </span>

            <span class="rounded-md bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 border border-teal-200">
              T.A. {{ AttendanceSummary.classGroup.academicYear.name }}
            </span>
          </div>

          <p class="mt-1.5 text-xs text-slate-500 flex flex-wrap items-center gap-4">
            <span class="inline-flex items-center gap-1">
              <UserCheck class="h-3.5 w-3.5 text-slate-400" />
              Wali Kelas:
              <strong class="text-slate-700">
                {{ AttendanceSummary.classGroup.homeroomTeacher.user.name }}
                <span v-if="AttendanceSummary.classGroup.homeroomTeacher.academicDegree">
                  , {{ AttendanceSummary.classGroup.homeroomTeacher.academicDegree }}
                </span>
              </strong>
            </span>

            <span class="inline-flex items-center gap-1">
              <Users class="h-3.5 w-3.5 text-slate-400" />
              Total Siswa:
              <strong class="text-slate-700">
                {{ AttendanceSummary.totalStudents }} /
                {{ AttendanceSummary.classGroup.capacity }}
              </strong>
            </span>
          </p>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <div class="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
          <p class="text-[11px] text-slate-500">Hadir</p>
          <p class="text-lg font-bold text-emerald-700 mt-1">
            {{ AttendanceSummary.totals.PRESENT }}
          </p>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
          <p class="text-[11px] text-slate-500">Terlambat</p>
          <p class="text-lg font-bold text-amber-600 mt-1">
            {{ AttendanceSummary.totals.LATE }}
          </p>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
          <p class="text-[11px] text-slate-500">Sakit</p>
          <p class="text-lg font-bold text-slate-800 mt-1">
            {{ AttendanceSummary.totals.SICK }}
          </p>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
          <p class="text-[11px] text-slate-500">Izin</p>
          <p class="text-lg font-bold text-slate-800 mt-1">
            {{ AttendanceSummary.totals.PERMITTED }}
          </p>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
          <p class="text-[11px] text-slate-500">Alpha</p>
          <p class="text-lg font-bold text-rose-600 mt-1">
            {{ AttendanceSummary.totals.ALPHA }}
          </p>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
          <p class="text-[11px] text-slate-500">Total</p>
          <p class="text-lg font-bold text-slate-900 mt-1">
            {{ AttendanceSummary.totals.total }}
          </p>
        </div>
      </div>

      <div class="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div class="border-b border-slate-100 px-5 py-3.5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800">
            Rekap Kehadiran Siswa
          </h3>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th class="py-3.5 pl-5 pr-3">No</th>
                <th class="px-3 py-3.5">Nama Siswa</th>
                <th class="px-3 py-3.5">NISN</th>
                <th class="px-3 py-3.5 text-center">Hadir</th>
                <th class="px-3 py-3.5 text-center">Terlambat</th>
                <th class="px-3 py-3.5 text-center">Sakit</th>
                <th class="px-3 py-3.5 text-center">Izin</th>
                <th class="px-3 py-3.5 text-center">Alpha</th>
                <th class="py-3.5 pl-3 pr-5 text-center">Total</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr v-if="AttendanceSummary.students.length === 0">
                <td colspan="9" class="px-5 py-10 text-center">
                  <div class="flex flex-col items-center gap-2">
                    <Users class="h-8 w-8 text-slate-300" />
                    <p class="font-medium text-slate-600">
                      Data presensi belum tersedia
                    </p>
                    <p class="text-xs text-slate-400">
                      Belum ada catatan presensi untuk kelas ini.
                    </p>
                  </div>
                </td>
              </tr>

              <tr v-for="(student, index) in AttendanceSummary.students" :key="student.studentEnrollmentId" class="hover:bg-slate-50/80 transition-colors">
                <td class="py-3.5 pl-5 pr-3 font-mono text-slate-400">
                  {{ index + 1 }}
                </td>
                <td class="px-3 py-3.5 font-medium text-slate-900">
                  {{ student.name }}
                </td>
                <td class="px-3 py-3.5 font-mono text-slate-500">
                  {{ student.username }}
                </td>
                <td class="px-3 py-3.5 text-center font-semibold text-emerald-700">
                  {{ student.PRESENT }}
                </td>
                <td class="px-3 py-3.5 text-center font-semibold text-amber-600">
                  {{ student.LATE }}
                </td>
                <td class="px-3 py-3.5 text-center">{{ student.SICK }}</td>
                <td class="px-3 py-3.5 text-center">{{ student.PERMITTED }}</td>
                <td class="px-3 py-3.5 text-center font-semibold text-rose-600">
                  {{ student.ALPHA }}
                </td>
                <td class="py-3.5 pl-3 pr-5 text-center font-bold text-slate-900">
                  {{ student.total }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section v-else class="mt-6 rounded-lg border border-slate-200 bg-white px-5 py-12 text-center">
      <Calendar class="mx-auto h-8 w-8 text-slate-300" />

      <p class="mt-3 text-sm font-medium text-slate-700">
        Data presensi tidak ditemukan
      </p>

      <p class="mt-1 text-xs text-slate-400">
        Pilih tahun ajaran dan kelas untuk melihat rekap presensi.
      </p>
    </section>
</template>