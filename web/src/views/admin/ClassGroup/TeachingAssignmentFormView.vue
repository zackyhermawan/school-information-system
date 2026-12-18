<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, UserCheck } from 'lucide-vue-next'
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

const route = useRoute()
const router = useRouter()

const classId = route.params.id as string
const assignmentId = computed(() => {
  const id = route.params.assignmentId

  return typeof id === 'string' && id.trim() !== '' ? id : null
})
const isEditMode = computed(() => Boolean(assignmentId.value))
const classGroup = ref<ClassGroup | null>(null)
const teachers = ref<TeacherForDropdown[]>([])
const subjects = ref<Subject[]>([])
const isLoading = ref(false)
const isSearchingTeachers = ref(false)
const isSearchingSubjects = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const activeEnrollTab = ref<'manual' | 'bulk'>('manual')

const teacherSearch = ref('')
const isTeacherDropdownOpen = ref(false)
const teacherDropdownRef = ref<HTMLElement | null>(null)

const subjectSearch = ref('')
const isSubjectDropdownOpen = ref(false)
const subjectDropdownRef = ref<HTMLElement | null>(null)


const form = ref<CreateTeachingAssignmentRequest>({
  teacherId: '',
  subjectId: '',
  classGroupId: classId,
})

const fetchClassGroup = async () => {
  const classResponse = await classGroupService.getClassGroupById(classId)
  classGroup.value = classResponse.data
}

const fetchTeachingAssignmentDetail = async () => {
  if (!assignmentId.value) return

  try {
    const response = await teachingAssignmentService.getTeachingAssignmentById(assignmentId.value)
    const detail: TeachingAssignment = response.data

    form.value = {
      teacherId: detail.teacher.user.id,
      subjectId: detail.subjectId,
      classGroupId: classId,
    }

    teacherSearch.value = `${detail.teacher.user.name} - ${detail.teacher.user.username}`

    subjectSearch.value = `${detail.subject.name} - ${detail.subject.code}`
  } catch (error) {
    alertError(getErrorMessage(error))
  }
}

const fetchTeachers = async () => {
  try {
    isSearchingTeachers.value = true

    const result = await teacherService.getTeachersForDropdown()
    teachers.value = result.data
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSearchingTeachers.value = false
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

const initPage = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    await fetchClassGroup()
    await fetchTeachers()
    await fetchSubjects()

    if (assignmentId.value) {
      await fetchTeachingAssignmentDetail()
    }
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isLoading.value = false
  }
}

const selectTeacher = (tcr: TeacherForDropdown) => {
  form.value.teacherId = tcr.id
  teacherSearch.value = `${tcr.name} - ${tcr.username}`
  isTeacherDropdownOpen.value = false
}

const selectSubject = (sub: Subject) => {
  form.value.subjectId = sub.id
  subjectSearch.value = `${sub.name} - ${sub.code}`
  isSubjectDropdownOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  if (teacherDropdownRef.value && !teacherDropdownRef.value.contains(event.target as Node)) {
    isTeacherDropdownOpen.value = false
  }
}

const handleClickSubjectOutside = (event: MouseEvent) => {
  if (subjectDropdownRef.value && !subjectDropdownRef.value.contains(event.target as Node)) {
    isSubjectDropdownOpen.value = false
  }
}

const goBackToDetail = () => {
  router.push({
    name: 'admin-class-group-detail',
    params: { id: classId },
    query: { tab: 'teacher-plotting' },
  })
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!form.value.teacherId) {
      errorMessage.value = 'Silakan pilih guru terlebih dahulu.'
      return
    }

    if (!form.value.subjectId) {
      errorMessage.value = 'Silakan pilih mata pelajaran terlebih dahulu.'
      return
    }

    const payload: CreateTeachingAssignmentRequest = {
      teacherId: form.value.teacherId,
      subjectId: form.value.subjectId,
      classGroupId: classId,
    }

    if (isEditMode.value && assignmentId.value) {
      await teachingAssignmentService.updateTeachingAssignment(
        assignmentId.value,
        {
          teacherId: payload.teacherId,
          subjectId: payload.subjectId,
        }
      )

      await alertSuccess('Berhasil memperbarui penugasan guru.')
    } else {
      await teachingAssignmentService.createTeachingAssignment(payload)

      await alertSuccess('Berhasil menambahkan penugasan guru.')
    }

    goBackToDetail()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSubmitting.value = false
  }
}

watch(teacherSearch, (_, __, onCleanup) => {
  if (activeEnrollTab.value !== 'manual') return
  const timeout = setTimeout(() => {
    fetchTeachers()
  }, 400)

  onCleanup(() => clearTimeout(timeout))
})

watch(subjectSearch, (_, __, onCleanup) => {
  if (!isSubjectDropdownOpen.value) return

  const timeout = setTimeout(() => {
    fetchSubjects()
  }, 400)

  onCleanup(() => clearTimeout(timeout))
})

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('click', handleClickSubjectOutside)

  initPage()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('click', handleClickSubjectOutside)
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
                {{ isEditMode ? 'Edit Penugasan Guru' : 'Tugaskan Guru ke Kelas' }}
                {{ classGroup?.name ?? '' }}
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
        <p class="text-xs text-slate-400">Total guru saat ini</p>
        <p class="text-sm font-bold text-slate-900">
          {{ classGroup._count.teachingAssignments }} Guru
        </p>
      </div>
    </div>
  </section>

  <section class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-4xl mx-auto">
    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
      Memuat data formulir...
    </div>

    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
      <div ref="teacherDropdownRef" class="relative">
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Pilih guru <span class="text-red-500">*</span>
        </label>

        <input v-model="teacherSearch" type="text" placeholder="Cari nama atau NIP Guru..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isTeacherDropdownOpen = true" @input="form.teacherId = ''; isTeacherDropdownOpen = true" @keydown.esc="isTeacherDropdownOpen = false"/>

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

          <p v-if="!isSearchingTeachers && teachers.length === 0" class="px-3 py-3 text-center text-xs text-slate-400">
            Guru tidak ditemukan
          </p>
        </div>

        <p class="mt-1 text-[11px] text-slate-400">
          Pencarian dilakukan berdasarkan nama atau NIP guru.
        </p>
      </div>

      <div ref="subjectDropdownRef" class="relative">
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Pilih Mata Pelajaran <span class="text-red-500">*</span>
        </label>

        <input v-model="subjectSearch" type="text" placeholder="Cari nama atau kode mata pelajaran..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isSubjectDropdownOpen = true" @input="form.subjectId = ''; isSubjectDropdownOpen = true" @keydown.esc="isSubjectDropdownOpen = false"/>

        <div v-if="isSubjectDropdownOpen" class="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          <p v-if="isSearchingSubjects" class="px-3 py-3 text-center text-xs text-slate-400">
            Mencari mata pelajaran...
          </p>

          <button v-for="sub in subjects" :key="sub.id" type="button" class="w-full px-3 py-2 text-left transition-colors hover:bg-slate-50 cursor-pointer" @click="selectSubject(sub)">
            <p class="text-xs font-medium text-slate-700">
              {{ sub.name }}
            </p>
            <p class="text-[11px] text-slate-400">
              NIP: {{ sub.code }}
            </p>
          </button>

          <p v-if="!isSearchingTeachers && teachers.length === 0" class="px-3 py-3 text-center text-xs text-slate-400">
            Mata pelajaran tidak ditemukan
          </p>
        </div>

        <p class="mt-1 text-[11px] text-slate-400">
          Pencarian dilakukan berdasarkan nama atau kode mata pelajaran.
        </p>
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