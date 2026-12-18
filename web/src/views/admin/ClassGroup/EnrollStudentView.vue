<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, UserCheck, UserPlus, Users, Search } from 'lucide-vue-next'
import type { ClassGroup } from '../../../types/class-group.ts'
import classGroupService from '../../../services/class-group.service.ts'
import studentEnrollmentService from '../../../services/student-enrollment.service.ts'
import type { BulkStudentEnrollmentRequest, CreateStudentEnrollmentRequest, StudentEnrollmentQuery, UnassignedStudent } from '../../../types/student-enrollment.ts'
import { getErrorMessage } from '../../../utils/errorMessage.ts'
import { alertError, alertSuccess } from '../../../utils/alert.ts'

const route = useRoute()
const router = useRouter()

const classId = route.params.id as string
const classGroup = ref<ClassGroup | null>(null)
const unassignedStudents = ref<UnassignedStudent[]>([])
const isLoading = ref(false)
const isSearchingStudents = ref(false)
const isSubmitting = ref(false)
const isBulkSubmitting = ref(false)
const errorMessage = ref('')

const activeEnrollTab = ref<'manual' | 'bulk'>('manual')

const studentSearch = ref('')
const isStudentDropdownOpen = ref(false)
const studentDropdownRef = ref<HTMLElement | null>(null)

const bulkSearch = ref('')
const selectedBulkStudentIds = ref<string[]>([])

const form = ref<CreateStudentEnrollmentRequest>({
  studentId: '',
  classGroupId: classId,
})

const fetchClassGroup = async () => {
  const classResponse = await classGroupService.getClassGroupById(classId)
  classGroup.value = classResponse.data
}

const fetchUnassignedStudents = async () => {
  const academicYearId = classGroup.value?.academicYearId
  if (!academicYearId) return

  try {
    isSearchingStudents.value = true

    const params: StudentEnrollmentQuery = {}
    const activeKeyword = activeEnrollTab.value === 'manual' ? studentSearch.value : bulkSearch.value

    if (activeKeyword.trim() !== '') {
      params.search = activeKeyword.trim()
    }

    const studentResponse = await studentEnrollmentService.getUnassignedStudent(academicYearId, params)
    unassignedStudents.value = studentResponse.data
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSearchingStudents.value = false
  }
}

const initPage = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    await fetchClassGroup()
    await fetchUnassignedStudents()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isLoading.value = false
  }
}

const selectManualStudent = (student: UnassignedStudent) => {
  form.value.studentId = student.id
  studentSearch.value = `${student.user.name} - ${student.user.username}`
  isStudentDropdownOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  if (studentDropdownRef.value && !studentDropdownRef.value.contains(event.target as Node)) {
    isStudentDropdownOpen.value = false
  }
}

const isAllBulkSelected = computed(() => {
  if (unassignedStudents.value.length === 0) return false
  return unassignedStudents.value.every((student) => selectedBulkStudentIds.value.includes(student.id))
})

const toggleSelectAllBulk = () => {
  if (isAllBulkSelected.value) {
    const visibleIds = new Set(unassignedStudents.value.map((student) => student.id))
    selectedBulkStudentIds.value = selectedBulkStudentIds.value.filter((id) => !visibleIds.has(id))
  } else {
    const merged = new Set([...selectedBulkStudentIds.value, ...unassignedStudents.value.map((student) => student.id)])
    selectedBulkStudentIds.value = Array.from(merged)
  }
}

const goBackToDetail = () => {
  router.push({ name: 'admin-class-group-detail', params: { id: classId } })
}

const handleManualSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!form.value.studentId) {
      errorMessage.value = 'Silakan pilih siswa terlebih dahulu dari daftar.'
      return
    }

    const payload: CreateStudentEnrollmentRequest = {
      studentId: form.value.studentId,
      classGroupId: classId,
    }

    await studentEnrollmentService.createStudentEnrollment(payload)
    await alertSuccess('Berhasil mendaftarkan siswa ke kelas')
    goBackToDetail()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSubmitting.value = false
  }
}

const handleBulkSubmit = async () => {
  try {
    isBulkSubmitting.value = true
    errorMessage.value = ''

    if (selectedBulkStudentIds.value.length === 0) {
      errorMessage.value = 'Minimal harus ada 1 siswa yang dipilih.'
      alertError(errorMessage.value)
      return
    }

    const payload: BulkStudentEnrollmentRequest = {
      classGroupId: classId,
      studentIds: selectedBulkStudentIds.value,
    }

    const result = await studentEnrollmentService.bulkCreateStudentEnrolments(payload)
    const insertedCount = result.data?.count ?? selectedBulkStudentIds.value.length

    await alertSuccess(`Berhasil mendaftarkan ${insertedCount} siswa ke kelas`)
    goBackToDetail()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isBulkSubmitting.value = false
  }
}

watch(studentSearch, (_, __, onCleanup) => {
  if (activeEnrollTab.value !== 'manual') return
  const timeout = setTimeout(() => {
    fetchUnassignedStudents()
  }, 400)

  onCleanup(() => clearTimeout(timeout))
})

watch(bulkSearch, (_, __, onCleanup) => {
  if (activeEnrollTab.value !== 'bulk') return
  const timeout = setTimeout(() => {
    fetchUnassignedStudents()
  }, 400)

  onCleanup(() => clearTimeout(timeout))
})

watch(activeEnrollTab, () => {
  errorMessage.value = ''
  fetchUnassignedStudents()
})

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  initPage()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <section class="space-y-4 max-w-4xl mx-auto">
    <button @click="goBackToDetail" class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
      <ArrowLeft class="h-4 w-4" /> Kembali ke Detail Kelas
    </button>

    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div>
        <div class="flex items-center gap-3">
          <h1 class="text-xl font-bold tracking-tight text-slate-900">
            Enroll Siswa ke Kelas {{ classGroup?.name ?? '' }}
          </h1>
          <span v-if="classGroup" class="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {{ classGroup.gradeLevel }}
          </span>
        </div>
        <p v-if="classGroup" class="mt-1 text-xs text-slate-500 flex items-center gap-1">
          <UserCheck class="h-3.5 w-3.5 text-slate-400" />
          Wali Kelas: {{ classGroup.homeroomTeacher.user.name }}
        </p>
      </div>

      <div v-if="classGroup" class="text-right">
        <p class="text-xs text-slate-400">Kapasitas Kelas</p>
        <p class="text-sm font-bold text-slate-900">
          {{ classGroup._count.enrollments }} / {{ classGroup.capacity === null ? 'Tidak terbatas' : classGroup.capacity }} Siswa
        </p>
      </div>
    </div>
  </section>

  <section class="mt-6 flex items-center gap-6 border-b border-slate-200 max-w-4xl mx-auto">
    <button type="button" @click="activeEnrollTab = 'manual'" :class="[activeEnrollTab === 'manual' ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700', 'pb-3 border-b-2 text-xs transition-all flex items-center gap-2 cursor-pointer']">
      <UserPlus class="h-4 w-4" />
      Input Manual
    </button>

    <button type="button" @click="activeEnrollTab = 'bulk'" :class="[activeEnrollTab === 'bulk' ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700', 'pb-3 border-b-2 text-xs transition-all flex items-center gap-2 cursor-pointer']">
      <Users class="h-4 w-4" />
      Bulk Unassigned ({{ unassignedStudents.length }})
    </button>
  </section>

  <section class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-4xl mx-auto">
    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
      Memuat data siswa...
    </div>

    <form v-else-if="activeEnrollTab === 'manual'" @submit.prevent="handleManualSubmit" class="space-y-5">
      <div ref="studentDropdownRef" class="relative">
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Pilih Siswa (Belum Punya Kelas) <span class="text-red-500">*</span>
        </label>

        <input v-model="studentSearch" type="text" placeholder="Cari nama atau NISN siswa..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isStudentDropdownOpen = true" @input="form.studentId = ''; isStudentDropdownOpen = true" @keydown.esc="isStudentDropdownOpen = false"/>

        <div v-if="isStudentDropdownOpen" class="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          <p v-if="isSearchingStudents" class="px-3 py-3 text-center text-xs text-slate-400">
            Mencari siswa...
          </p>

          <button v-for="student in unassignedStudents" :key="student.id" type="button" class="w-full px-3 py-2 text-left transition-colors hover:bg-slate-50 cursor-pointer" @click="selectManualStudent(student)">
            <p class="text-xs font-medium text-slate-700">
              {{ student.user.name }}
            </p>
            <p class="text-[11px] text-slate-400">
              NISN: {{ student.user.username }}
            </p>
          </button>

          <p v-if="!isSearchingStudents && unassignedStudents.length === 0" class="px-3 py-3 text-center text-xs text-slate-400">
            Siswa tidak ditemukan
          </p>
        </div>

        <p class="mt-1 text-[11px] text-slate-400">
          Pencarian dilakukan berdasarkan nama atau username/NISN siswa yang belum terdaftar di rombel.
        </p>
      </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToDetail" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
          {{ isSubmitting ? 'Menyimpan...' : 'Simpan & Masukkan ke Kelas' }}
        </button>
      </div>
    </form>

    <div v-else class="space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative w-full sm:w-80">
          <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search class="h-4 w-4" />
          </span>
          <input v-model="bulkSearch" type="text" placeholder="Cari nama atau NISN siswa unassigned..." class="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>

        <p class="text-xs text-slate-500">
          Terpilih: <span class="font-semibold text-slate-900">{{ selectedBulkStudentIds.length }}</span> siswa
        </p>
      </div>

      <div class="overflow-x-auto rounded-lg border border-slate-200">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
            <tr>
              <th scope="col" class="py-3 pl-4 pr-2 w-10">
                <input type="checkbox" :checked="isAllBulkSelected" @change="toggleSelectAllBulk" class="rounded border-slate-300 text-slate-900 focus:ring-0 cursor-pointer"/>
              </th>
              <th scope="col" class="px-3 py-3">NISN</th>
              <th scope="col" class="px-3 py-3">Nama Siswa</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-if="isSearchingStudents">
              <td colspan="3" class="py-8 text-center text-slate-400">
                Mencari data siswa...
              </td>
            </tr>

            <tr v-else-if="unassignedStudents.length === 0">
              <td colspan="3" class="py-8 text-center text-slate-400">
                Tidak ada siswa unassigned yang ditemukan.
              </td>
            </tr>

            <tr v-for="student in unassignedStudents" :key="student.id" class="hover:bg-slate-50 transition-colors">
              <td class="py-3 pl-4 pr-2">
                <input v-model="selectedBulkStudentIds" type="checkbox" :value="student.id" class="rounded border-slate-300 text-slate-900 focus:ring-0 cursor-pointer"/>
              </td>
              <td class="px-3 py-3 font-mono text-slate-500">
                {{ student.user.username }}
              </td>
              <td class="px-3 py-3 font-medium text-slate-900">
                {{ student.user.name }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToDetail" :disabled="isBulkSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="button" @click="handleBulkSubmit" :disabled="isBulkSubmitting || selectedBulkStudentIds.length === 0" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
          {{ isBulkSubmitting ? 'Menyimpan...' : `Masukkan Siswa Terpilih (${selectedBulkStudentIds.length})` }}
        </button>
      </div>
    </div>
  </section>
</template>