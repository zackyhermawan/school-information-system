<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Search,
  RotateCcw,
  Eye,
  Calendar
} from 'lucide-vue-next'
import attendanceService from '../../../services/attendance.service'
import type { AttendanceSession, AttendanceSessionQuery } from '../../../types/attendance'
import { getErrorMessage } from '../../../utils/errorMessage'
import academicYearService from '../../../services/academic-year.service'
import classGroupService from '../../../services/class-group.service'
import type { AcademicQuery, AcademicYear } from '../../../types/academic-year'
import type { ClassGroup } from '../../../types/class-group'
import { formatDate } from '../../../utils/formatDate'
import type { Subject, SubjectQuery } from '../../../types/subject'
import subjectService from '../../../services/subject.service'

const router = useRouter()

const startDate = ref('')
const endDate = ref('')
const attendanceHistory = ref<AttendanceSession[]>([])
const isInitializing = ref(true)
const errorMessage = ref('')
const isAttendanceHistoryLoading = ref(false)
const isLoading = computed(() => {
  return(
    isAttendanceHistoryLoading.value || isLoadingAcademicYears.value || isLoadingClassGroup.value || isLoadingSubject.value
  )
})

const academicYears = ref<AcademicYear[]>([])
const selectedAcademicYear = ref('')
const isLoadingAcademicYears = ref(false)

const classGroups = ref<ClassGroup[]>([])
const selectedClassGroup = ref('')
const isLoadingClassGroup = ref(false)

const subjects = ref<Subject[]>([])
const selectedSubject = ref('')
const isLoadingSubject = ref(false)

const fetchAttendanceHistory = async () => {
  isAttendanceHistoryLoading.value = true
  errorMessage.value = ''
  try {

    const params: AttendanceSessionQuery =  {
      academicYearId: selectedAcademicYear.value || undefined,
      classGroupId: selectedClassGroup.value || undefined,
      subjectId: selectedSubject.value || undefined,
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined
    }

    if (startDate.value && endDate.value && startDate.value > endDate.value) {
      errorMessage.value = 'Tanggal mulai tidak boleh lebih besar dari tanggal selesai.'
      attendanceHistory.value = []
      isAttendanceHistoryLoading.value = false
      return
    }

    const result = await attendanceService.getHistory(params)
    attendanceHistory.value = result.data

  } catch (error) {
    console.error(getErrorMessage(error))
    errorMessage.value = getErrorMessage(error) || 'Riwayat kehadiran gagal dimuat. Silakan coba lagi.'
  } finally {
    isAttendanceHistoryLoading.value = false
  }
}

const fetchAcademicYears = async () => {
  isLoadingAcademicYears.value = true
  try {
    const params: AcademicQuery = {}
    const result = await academicYearService.getAcademicYears(params)
    academicYears.value = result.data

  } catch (error) {
    console.error(getErrorMessage(error))
  } finally {
    isLoadingAcademicYears.value = false
  }
}

const fetchClassGroups = async () => {
  isLoadingClassGroup.value = true

  try {
    const response = await classGroupService.getTeacherClassGroups(selectedAcademicYear.value || undefined)

    classGroups.value = response.data
  } catch (error) {
    console.error(getErrorMessage(error))
    classGroups.value = []
  } finally {
    isLoadingClassGroup.value = false
  }
}

const fetchSubjects = async () => {

  try {
    isLoadingSubject.value = true

    const response = await subjectService.getTeacherSubjects(selectedAcademicYear.value || undefined)

    subjects.value = response.data
  } catch (error) {
    console.log(error)
    console.log(getErrorMessage(error))
  } finally {
    isLoadingSubject.value = false
  }
}

const resetFilters = () => {
  selectedAcademicYear.value = selectedAcademicYear.value
  selectedClassGroup.value = ''
  selectedSubject.value = ''
  startDate.value = ''
  endDate.value = ''
}

const goToDetail = (id: any) => {
  router.push({
    name: 'teacher-attendance-detail',
    params: { id }
  }) 
}


watch(selectedAcademicYear, async () => {
  if (isInitializing.value) return

  selectedClassGroup.value = ''
  selectedSubject.value = ''

  await fetchClassGroups()
  await fetchSubjects()
  await fetchAttendanceHistory()
})

watch([selectedClassGroup, selectedSubject, startDate, endDate], () => {
  if (isInitializing.value) return

  fetchAttendanceHistory()
})

onMounted(async () => {
  await fetchAcademicYears()

  const activeAcademicYear = academicYears.value.find(
    (ay) => ay.isActive
  )

  selectedAcademicYear.value = activeAcademicYear?.id ?? ''

  await Promise.all([
    fetchClassGroups(),
    fetchSubjects(),
  ])

  isInitializing.value = false

  await fetchAttendanceHistory()
})
</script>

<template>
    <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          Riwayat Kehadiran
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Riwayat sesi presensi kelas dan mata pelajaran yang Anda ampu.
        </p>
      </div>
    </section>

    <section class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Tahun Ajaran</label>
          <select v-model="selectedAcademicYear" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
            <option value="">Semua Tahun Ajaran</option>
            <option v-for="ay in academicYears" :key="ay.id" :value="ay.id">
              T.A {{ ay.name }} {{ ay.isActive ? '(Aktif)' : '' }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Kelas</label>
          <select
            v-model="selectedClassGroup"
            class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
            <option value="">Semua Kelas</option>
            <option v-for="cls in classGroups" :key="cls.id" :value="cls.id">
              {{ cls.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
          <select v-model="selectedSubject" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
            <option value="">Semua Mata Pelajaran</option>
            <option v-for="sub in subjects" :key="sub.id" :value="sub.id">
              {{ sub.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Rentang Tanggal</label>
          <div class="grid grid-cols-2 gap-1.5">
            <input v-model="startDate" type="date" aria-label="Tanggal Mulai" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-700 focus:border-slate-400 focus:outline-none"/>
            <input v-model="endDate" type="date" aria-label="Tanggal Selesai" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-700 focus:border-slate-400 focus:outline-none"/>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-3 border-t border-slate-100 text-xs pt-3 sm:flex-row sm:items-center sm:justify-between">
        <span class="inline-flex items-center gap-1.5">
          <Calendar class="h-3.5 w-3.5 text-slate-400" />
          Rentang:
          <strong class="text-slate-700">
            {{ startDate || 'Awal' }} - {{ endDate || 'Sekarang' }}
          </strong>
        </span>

        <button @click="resetFilters" type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer self-end sm:self-auto">
          <RotateCcw class="h-3.5 w-3.5" />
          Reset Filter
        </button>
      </div>
    </section>

    <section class="mt-5 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
            <tr>
              <th scope="col" class="py-3.5 pl-5 pr-3">Tanggal</th>
              <th scope="col" class="px-3 py-3.5">Kelas</th>
              <th scope="col" class="px-3 py-3.5">Mata Pelajaran</th>
              <th scope="col" class="px-3 py-3.5 text-center">Jumlah Siswa</th>
              <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-if="isLoading">
                <td colspan="6" class="px-5 py-10 text-center text-slate-500">Memuat riwayat presensi...</td>
            </tr>

            <tr v-if="attendanceHistory.length === 0">
              <td colspan="5" class="py-8 text-center text-slate-400">
                Tidak ada riwayat kehadiran presensi.
              </td>
            </tr>

            <tr v-for="item in attendanceHistory" :key="item.id" class="hover:bg-slate-50/80 transition-colors">
              <td class="py-3.5 pl-5 pr-3 font-medium text-slate-900">
                <span class="inline-flex items-center gap-1.5">
                  <Calendar class="h-3.5 w-3.5 text-slate-400" />
                  {{ formatDate(item.date) }}
                </span>
              </td>

              <td class="px-3 py-3.5">
                <span class="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                  {{ item.classGroup.name }}
                </span>
              </td>

              <td class="px-3 py-3.5 font-medium text-slate-900">
                {{ item.subject.name }}
              </td>

              <td class="px-3 py-3.5 text-center font-semibold text-slate-800">
                {{ item.totalStudents }} Siswa
              </td>

              <td class="py-3.5 pl-3 pr-5 text-right">
                <button @click="goToDetail(item.id)" class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                  <Eye class="h-3.5 w-3.5 text-slate-400" />
                  Detail
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
</template>