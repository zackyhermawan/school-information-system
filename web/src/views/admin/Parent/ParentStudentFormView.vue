<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, UserCheck, UserRound } from 'lucide-vue-next'
import type { ClassGroup } from '../../../types/class-group.ts'
import classGroupService from '../../../services/class-group.service.ts'
import { getErrorMessage } from '../../../utils/errorMessage.ts'
import { alertError, alertSuccess } from '../../../utils/alert.ts'
import type { TeacherForDropdown } from '../../../types/teacher.ts'
import teacherService from '../../../services/teacher.service.ts'
import subjectService from '../../../services/subject.service.ts'
import type { Subject, SubjectQuery } from '../../../types/subject.ts'
import type { CreateTeachingAssignmentRequest, TeachingAssignment } from '../../../types/teaching-assignment.ts'
import teachingAssignmentService from '../../../services/teaching-assignment.service.ts'
import type { CreateParentStudentRequest, ParentStudent } from '../../../types/parent.ts'
import type { GuardianRelationship, StudentForDropdown } from '../../../types/student.ts'
import type { UserById } from '../../../types/user.ts'
import userService from '../../../services/user.service.ts'
import parentStudentService from '../../../services/parent-student.service.ts'
import studentService from '../../../services/student.service.ts'

const route = useRoute()
const router = useRouter()

const parentStudentId = computed(() => String(route.params.id || ''))
const parentId = computed(() => String(route.query.parentId || ''))
const userId = computed(() => String(route.query.userId || ''))
const isEditMode = computed(() => Boolean(parentStudentId.value))
const parentStudent = ref<ParentStudent | null>(null)
const isLoading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const parent = ref<UserById | null>(null)
const isLoadingParent = ref(false)

const students = ref<StudentForDropdown[]>([])
const isSearchingStudent = ref(false)
const studentSearch = ref('')
const isStudentDropdownOpen = ref(false)
const studentDropdownRef = ref<HTMLElement | null>(null)

const selectedStudent = computed(() => students.value.find(item => item.id === form.value.studentId))

const form = ref({
    parentId: parentId.value,
    studentId: '',
    relationship: 'FATHER' as GuardianRelationship,
    isPrimary: false
})

const fetchParent = async () => {
    try {
        isLoadingParent.value = true
        parent.value = await userService.getUserById(userId.value)

    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    } finally {
        isLoadingParent.value = false
    }
}

const fetchParentStudent = async () => {
  if (!parentStudentId.value) return

  try {
    const response = await parentStudentService.getParentStudentById(parentStudentId.value)
    parentStudent.value = response.data

    form.value = {
        parentId: parentId.value, 
        studentId: parentStudent.value.studentId,
        relationship: parentStudent.value.relationship,
        isPrimary: parentStudent.value.isPrimary,
    }

    studentSearch.value = `${parentStudent.value.student.user.name} - ${parentStudent.value.student.user.name}`

  } catch (error) {
    alertError(getErrorMessage(error))
  }
}

const fetchStudent = async () => {
  try {
    isSearchingStudent.value = true

    const result = await studentService.getStudentForDropdown()
    students.value = result.data
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSearchingStudent.value = false
  }
}

const selectStudent = (std: StudentForDropdown) => {
  form.value.studentId = std.student?.id ?? ""
  studentSearch.value = `${std.name} - ${std.username}`
  isStudentDropdownOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  if (studentDropdownRef.value && !studentDropdownRef.value.contains(event.target as Node)) {
    isStudentDropdownOpen.value = false
  }
}

const goBackToDetail = () => {
  router.push({
    name: 'admin-parent-detail',
    params: { id: userId.value }
  })
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!form.value.studentId) {
      errorMessage.value = 'Silakan pilih student terlebih dahulu.'
      return
    }

    if (isEditMode.value) {
        await parentStudentService.updateParentStudent({
            parentId: parentId.value,
            studentId: form.value.studentId,
            relationship: form.value.relationship,
            isPrimary: form.value.isPrimary
        })

        await alertSuccess('Berhasil memperbarui hubungan anak.')
    } else {
        await parentStudentService.createParentStudent({
            parentId: parentId.value,
            studentId: form.value.studentId,
            relationship: form.value.relationship,
            isPrimary: form.value.isPrimary
        })

        await alertSuccess('Berhasil mengatur hubungan anak.')
    }

    goBackToDetail()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
  } finally {
    isSubmitting.value = false
  }
}

watch(studentSearch, (_, __, onCleanup) => {
  const timeout = setTimeout(() => {
        fetchStudent();
    }, 500);

  onCleanup(() => clearTimeout(timeout))
})

onMounted(async () => {
    document.addEventListener('click', handleClickOutside)
    if (isEditMode.value) {
        await fetchParentStudent()
    }

    await Promise.all([
        fetchStudent(),
        fetchParent()
    ])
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

    <div v-if="parent" class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
            <div class="flex items-center gap-3">
                <h1 class="text-xl font-bold tracking-tight text-slate-900">
                    Hubungkan Siswa dengan Orang Tua
                </h1>
            </div>
            <p class="mt-1 text-xs text-slate-500 flex items-center gap-1">
                <UserCheck class="h-3.5 w-3.5 text-slate-400" />
                Orang Tua / Wali: <strong>{{ parent.name }}</strong> 
            </p>
        </div>
    </div>
    
  </section>

  <section class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-4xl mx-auto">
    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
      Memuat data formulir...
    </div>

    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
        <div ref="studentDropdownRef" class="relative">
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
                Pilih Siswa <span class="text-red-500">*</span>
            </label>

            <input v-model="studentSearch" type="text" placeholder="Cari nama atau NISN siswa..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isStudentDropdownOpen = true" @input="form.studentId = ''; isStudentDropdownOpen = true" @keydown.esc="isStudentDropdownOpen = false"/>

            <div v-if="isStudentDropdownOpen" class="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                <p v-if="isSearchingStudent" class="px-3 py-3 text-center text-xs text-slate-400">
                    Mencari siswa...
                </p>

                <button v-for="std in students" :key="std.id" type="button" class="w-full px-3 py-2 text-left transition-colors hover:bg-slate-50 cursor-pointer" @click="selectStudent(std)">
                    <p class="text-xs font-medium text-slate-700">
                        {{ std.name }}
                    </p>
                    <p class="text-[11px] text-slate-400">
                        NIP: {{ std.username }}
                    </p>
                </button>

                <p v-if="!isSearchingStudent" class="px-3 py-3 text-center text-xs text-slate-400">
                    Siswa tidak ditemukan
                </p>
            </div>

            <p class="mt-1 text-[11px] text-slate-400">
                Pencarian dilakukan berdasarkan nama atau username/NISN guru.
            </p>
        </div>

      <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">
                Hubungan Keluarga<span class="text-red-500">*</span>
            </label>
            <select v-model="form.relationship" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none mb-3" required>
                <option value="FATHER">Ayah</option>
                <option value="MOTHER">Ibu</option>
                <option value="GRANDFATHER">Kakek</option>
                <option value="GRANDMOTHER">Nenek</option>
                <option value="OTHER">Lainnya</option>
            </select>
        </div>

        <div>
            <label class="group flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 bg-slate-50/50 transition-all hover:bg-slate-100/60">
                <input v-model="form.isPrimary" type="checkbox"  class="h-4 w-4 rounded border-slate-300 text-slate-900 transition focus:ring-slate-900 cursor-pointer" />
                <div class="flex flex-col">
                    <span class="text-xs font-semibold text-slate-800">Jadikan Orang Tua / Wali Utama</span>
                </div>
            </label>
        </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToDetail" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition- hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
            {{ isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Penugasan' }}
        </button>
      </div>
    </form>
  </section>
</template>