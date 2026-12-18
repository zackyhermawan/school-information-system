<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Search,
  RotateCcw,
  Eye,
  Calendar
} from 'lucide-vue-next'
import { getErrorMessage } from '../../../utils/errorMessage'
import type { AttendanceSession, AttendanceSessionQuery } from '../../../types/attendance'
import attendanceSessionService from '../../../services/attendance.service'
import academicYearService from '../../../services/academic-year.service'
import type { AcademicQuery, AcademicYear } from '../../../types/academic-year'
import type { TeacherForDropdown } from '../../../types/teacher'
import type { Subject, SubjectQuery } from '../../../types/subject'
import { formatDate } from '../../../utils/formatDate'
import type { ClassGroup } from '../../../types/class-group'
import classGroupService from '../../../services/class-group.service'
import { alertError } from '../../../utils/alert'
import teacherService from '../../../services/teacher.service'
import subjectService from '../../../services/subject.service'
import type { UserQuery } from '../../../types/user'

const router = useRouter()

const attendanceSessions = ref<AttendanceSession[]>([])
const selectedAcademicYear = ref('')
const selectedClassGroup = ref('')
const selectedTeacher = ref('')
const selectedSubject = ref('')
const startDate = ref('')
const endDate = ref('')
const isLoadingAttendanceHistory = ref(false)
const isLoading = computed(() => {
  return(
    isLoadingAcademicYears.value ||
    isLoadingClassGroup.value ||
    isLoadingAttendanceHistory.value
  )
})
const errorMessage = ref('')

const isLoadingAcademicYears = ref(false)
const academicYears = ref<AcademicYear[]>([])

const isSearchingTeachers = ref(false)
const teacherSearch = ref('')
const isTeacherDropdownOpen = ref(false)
const teacherDropdownRef = ref<HTMLElement | null>(null)
const teachers = ref<TeacherForDropdown[]>([])

const isSearchingSubjects = ref(false)
const subjectSearch = ref('')
const isSubjectDropdownOpen = ref(false)
const subjectDropdownRef = ref<HTMLElement | null>(null)
const subjects = ref<Subject[]>([])

const isLoadingClassGroup = ref(false)
const classGroups = ref<ClassGroup[]>([])

const fetchAttendanceHistory = async () => {
  try {
    isLoadingAttendanceHistory.value = true
    errorMessage.value = ''

    const params: AttendanceSessionQuery = {
      academicYearId: selectedAcademicYear.value || undefined,
      classGroupId: selectedClassGroup.value || undefined,
      teacherId: selectedTeacher.value || undefined,
      subjectId: selectedSubject.value || undefined,
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined
    }

    if (startDate.value && endDate.value && startDate.value > endDate.value) {
      errorMessage.value = 'Tanggal mulai tidak boleh lebih besar dari tanggal selesai.'
      attendanceSessions.value = []
      isLoadingAttendanceHistory.value = false
      return
    }

    const result = await attendanceSessionService.getHistory(params)
    attendanceSessions.value = result.data

    await fetchAcademicYears()
    await fetchClassGroups()
    await fetchTeachers()
    await fetchSubjects()

  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoadingAttendanceHistory.value = false
  }
}

const fetchAcademicYears = async () => {
  isLoadingAcademicYears.value = true
  try {
    const params: AcademicQuery = {}
    const result = await academicYearService.getAcademicYears(params)
    academicYears.value = result.data

    const activeAcademicYear = academicYears.value.find((ay) => ay.isActive === true)
    if (activeAcademicYear) {
      selectedAcademicYear.value = activeAcademicYear.id
    }
  } catch (error) {
    console.error(getErrorMessage(error))
  } finally {
    isLoadingAcademicYears.value = false
  }
}

const fetchClassGroups = async () => {
  if (!selectedAcademicYear.value) return

  try {
    isLoadingClassGroup.value = true

    const response = await classGroupService.getClassGroups({
      academicYearId: selectedAcademicYear.value,
    })

    classGroups.value = response.data
  } catch (error) {
    console.error(getErrorMessage(error))
  } finally {
    isLoadingClassGroup.value = false
  }
}

const fetchTeachers = async () => {
  try {
    isSearchingTeachers.value = true
    const params: UserQuery = {}

    if (teacherSearch.value.trim()) {
      params.search = teacherSearch.value.trim()
    }

    const result = await teacherService.getTeachersForDropdown(params)
    teachers.value = result.data
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSearchingTeachers.value = false
  }
}

const selectTeacher = (tcr: TeacherForDropdown) => {
  selectedTeacher.value = tcr.teacher?.id ?? ''
  teacherSearch.value = `${tcr.name} - ${tcr.username}`
  isTeacherDropdownOpen.value = false
}

const handleClickTeacherOutside = (event: MouseEvent) => {
  if (teacherDropdownRef.value && !teacherDropdownRef.value.contains(event.target as Node)) {
    isTeacherDropdownOpen.value = false
  }
}

const fetchSubjects = async () => {
  try {
    isSearchingSubjects.value = true

    const params: SubjectQuery = {}

    if (subjectSearch.value.trim() !== '') {
      params.search = subjectSearch.value.trim()
    }

    const result = await subjectService.getSubjects(params)
    subjects.value = result.data
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSearchingSubjects.value = false
  }
}

const selectSubject = (sub: Subject) => {
  selectedSubject.value = sub.id
  subjectSearch.value = `${sub.name} - ${sub.code}`
  isSubjectDropdownOpen.value = false
}

const handleClickSubjectOutside = (event: MouseEvent) => {
  if (subjectDropdownRef.value && !subjectDropdownRef.value.contains(event.target as Node)) {
    isSubjectDropdownOpen.value = false
  }
}

const resetFilters = () => {
  selectedAcademicYear.value = ''
  selectedClassGroup.value = ''
  selectedTeacher.value = ''
  selectedSubject.value = ''
  startDate.value = ''
  endDate.value = ''
  teacherSearch.value = ''
  subjectSearch.value = ''
}

const goToDetail = (id: string) => {
  router.push({
    name: 'admin-attendance-detail',
    params: {
      id
    }
  })
}

watch([selectedAcademicYear, selectedClassGroup, selectedTeacher, selectedSubject, startDate, endDate], () => {
    fetchAttendanceHistory()
})

watch(teacherSearch, (_, __, onCleanup) => {
  const timeout = setTimeout(() => {
    fetchTeachers()
  }, 400)

  onCleanup(() => clearTimeout(timeout))
})

watch(subjectSearch, (_, __, onCleanup) => {
  const timeout = setTimeout(() => {
    fetchSubjects()
  }, 400)

  onCleanup(() => clearTimeout(timeout))
})

onMounted(() => {
  document.addEventListener('click', handleClickTeacherOutside)
  document.addEventListener('click', handleClickSubjectOutside)

  fetchAttendanceHistory()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickTeacherOutside)
  document.removeEventListener('click', handleClickSubjectOutside)
})

</script>

<template>
    <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          Riwayat Presensi
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Pantau riwayat sesi presensi seluruh kelas berdasarkan tahun ajaran, rombel, guru, mapel, dan rentang tanggal.
        </p>
      </div>
    </section>

    <section class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
          <select v-model="selectedClassGroup" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
            <option value="">Semua Kelas</option>
            <option v-for="cls in classGroups" :key="cls.id" :value="cls.id">
              {{ cls.name }}
            </option>
          </select>
        </div>

        <div ref="teacherDropdownRef" class="relative">
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Pilih guru
          </label>

          <input v-model="teacherSearch" type="text" placeholder="Cari nama atau NIP Guru..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isTeacherDropdownOpen = true" @input="selectedTeacher = ''; isTeacherDropdownOpen = true" @keydown.esc="isTeacherDropdownOpen = false"/>

          <div v-if="isTeacherDropdownOpen" class="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
            <p v-if="isSearchingTeachers" class="px-3 py-3 text-center text-xs text-slate-400">
              Mencari guru...
            </p>

            <button v-for="tcr in teachers" :key="tcr.id" type="button" class="w-full px-3 py-2 text-left transition-colors hover:bg-slate-50 cursor-pointer" @click="selectTeacher(tcr)">
              <p class="text-xs font-medium text-slate-700">
                {{ tcr.name }}
              </p>
              <p class="text-[11px] text-slate-400">
                NIP: {{ tcr.username }}
              </p>
            </button>

            <p v-if="teachers.length === 0" class="px-3 py-3 text-center text-xs text-slate-400">
              Guru tidak ditemukan
            </p>
          </div>
        </div>

        <div ref="subjectDropdownRef" class="relative">
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Pilih Mata Pelajaran
          </label>

          <input v-model="subjectSearch" type="text" placeholder="Cari nama mata pelajaran..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isSubjectDropdownOpen = true" @input="selectedSubject = ''; isSubjectDropdownOpen = true" @keydown.esc="isSubjectDropdownOpen = false"/>

          <div v-if="isSubjectDropdownOpen" class="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
            <p v-if="isSearchingSubjects" class="px-3 py-3 text-center text-xs text-slate-400">
              Mencari mata pelajaran...
            </p>

            <button v-for="sub in subjects" :key="sub.id" type="button" class="w-full px-3 py-2 text-left transition-colors hover:bg-slate-50 cursor-pointer" @click="selectSubject(sub)">
              <p class="text-xs font-medium text-slate-700">
                {{ sub.name }}
              </p>
              <p class="text-[11px] text-slate-400">
                Kode: {{ sub.code }}
              </p>
            </button>

            <p v-if="subjects.length === 0" class="px-3 py-3 text-center text-xs text-slate-400">
              Mata pelajaran tidak ditemukan
            </p>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Rentang Tanggal</label>
          <div class="grid grid-cols-2 gap-1.5">
            <input v-model="startDate" type="date" aria-label="Tanggal Mulai" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-700 focus:border-slate-400 focus:outline-none"/>
            <input v-model="endDate" type="date" aria-label="Tanggal Selesai" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-700 focus:border-slate-400 focus:outline-none"/>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-3 border-t text-xs border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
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

    <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
      {{ errorMessage }}
    </div>

    <section class="mt-5 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
            <tr>
              <th scope="col" class="py-3.5 pl-5 pr-3">Tanggal</th>
              <th scope="col" class="px-3 py-3.5">Kelas</th>
              <th scope="col" class="px-3 py-3.5">Mata Pelajaran</th>
              <th scope="col" class="px-3 py-3.5">Guru Pencatat</th>
              <th scope="col" class="px-3 py-3.5 text-center">Jumlah Siswa</th>
              <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-if="isLoading">
                <td colspan="6" class="px-5 py-10 text-center text-slate-500">Memuat riwayat presensi...</td>
            </tr>

            <tr v-if="attendanceSessions.length === 0">
              <td colspan="6" class="py-8 text-center text-slate-400">
                Tidak ada data riwayat presensi yang ditemukan.
              </td>
            </tr>

            <tr v-for="item in attendanceSessions" :key="item.id" class="hover:bg-slate-50/80 transition-colors">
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

              <td class="px-3 py-3.5 text-slate-600">
                {{ item.recordedBy }}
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