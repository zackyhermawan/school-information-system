<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import type { AcademicQuery, AcademicYear } from '../../../types/academic-year'
import type { TeacherForDropdown } from '../../../types/teacher'
import type { ClassGroup, CreateClassGroupRequest, UpdateClassGropRequest } from '../../../types/class-group'
import academicYearService from '../../../services/academic-year.service'
import teacherService from '../../../services/teacher.service'
import classGroupService from '../../../services/class-group.service'
import { alertError, alertSuccess } from '../../../utils/alert'
import { getErrorMessage } from '../../../utils/errorMessage'

const route = useRoute()
const router = useRouter()

const classGroupId = computed(() => {
  const id = route.params.id
  return typeof id === 'string' && id.trim() !== '' ? id : null
})

const isEditMode = computed(() => Boolean(classGroupId.value))

const academicYears = ref<AcademicYear[]>([])
const teachers = ref<TeacherForDropdown[]>([])
const isLoadingData = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const teacherSearch = ref('')
const isTeacherDropdownOpen = ref(false)
const teacherDropdownRef = ref<HTMLElement | null>(null)

const form = ref<CreateClassGroupRequest>({
  academicYearId: '',
  name: '',
  gradeLevel: 10,
  capacity: null,
  homeroomTeacherId: '',
})

const fetchAcademicYears = async () => {
  const params: AcademicQuery = {}
  const result = await academicYearService.getAcademicYears(params)
  academicYears.value = result.data

  if (!isEditMode.value && !form.value.academicYearId) {
    const activeAcademicYear = academicYears.value.find((ay) => ay.isActive === true)
    if (activeAcademicYear) {
      form.value.academicYearId = activeAcademicYear.id
    }
  }
}

const fetchTeachers = async () => {
  const result = await teacherService.getTeachersForDropdown()
  teachers.value = result.data
}

const fetchClassGroupDetail = async (id: string) => {
  const result = await classGroupService.getClassGroupById(id)
  const detail: ClassGroup = result.data

  form.value = {
    academicYearId: detail.academicYearId,
    name: detail.name,
    gradeLevel: detail.gradeLevel,
    capacity: detail.capacity,
    homeroomTeacherId: detail.homeroomTeacherId,
  }

  if (detail.homeroomTeacher?.user) {
    teacherSearch.value = `${detail.homeroomTeacher.user.name} - ${detail.homeroomTeacher.user.username}`
  }
}

const filteredTeachers = computed(() => {
  const keyword = teacherSearch.value.toLowerCase().trim()
  if (!keyword) return teachers.value

  return teachers.value.filter((teacher) => {
    const name = teacher.name.toLowerCase()
    const username = teacher.username.toLowerCase()
    return name.includes(keyword) || username.includes(keyword)
  })
})

const selectTeacher = (teacher: TeacherForDropdown) => {
  const teacherId = teacher.teacher?.id
  if (!teacherId) return

  form.value.homeroomTeacherId = teacherId
  teacherSearch.value = `${teacher.name} - ${teacher.username}`
  isTeacherDropdownOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  if (
    teacherDropdownRef.value &&
    !teacherDropdownRef.value.contains(event.target as Node)
  ) {
    isTeacherDropdownOpen.value = false
  }
}

const buildPayload = (): CreateClassGroupRequest => {
  return {
    academicYearId: form.value.academicYearId,
    name: form.value.name.trim(),
    gradeLevel: Number(form.value.gradeLevel),
    capacity: form.value.capacity,
    homeroomTeacherId: form.value.homeroomTeacherId,
  }
}

const goBackToList = () => {
  router.push({ name: 'admin-class-groups' })
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!form.value.name) {
      errorMessage.value = 'Silakan isi nama kelas terlebih dahulu.'
      return
    }

    if (!form.value.homeroomTeacherId) {
      errorMessage.value = 'Silakan pilih wali kelas terlebih dahulu dari daftar.'
      return
    }

    const payload = buildPayload()

    if (isEditMode.value && classGroupId.value) {
      const updatePayload: UpdateClassGropRequest = payload
      await classGroupService.updateClassGroup(classGroupId.value, updatePayload)
      await alertSuccess('Berhasil memperbarui data kelas')
    } else {
      await classGroupService.createClassGroup(payload)
      await alertSuccess('Berhasil menambahkan data kelas baru')
    }

    goBackToList()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  document.addEventListener('click', handleClickOutside)
  try {
    isLoadingData.value = true
    errorMessage.value = ''

    await Promise.all([fetchAcademicYears(), fetchTeachers()])

    if (classGroupId.value) {
      await fetchClassGroupDetail(classGroupId.value)
    }
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isLoadingData.value = false
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <section class="flex flex-col max-w-4xl mx-auto gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        {{ isEditMode ? 'Edit Kelas / Rombel' : 'Tambah Kelas / Rombel' }}
      </h1>
      <!-- <p class="mt-1 text-sm text-slate-500">
        {{ isEditMode ? 'Perbarui informasi rombongan belajar dan wali kelas.' : 'Tambahkan rombongan belajar baru ke dalam sistem.' }}
      </p> -->
    </div>

    <div>
      <button type="button" @click="goBackToList" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
        <ArrowLeft class="h-4 w-4" />
        Kembali ke Daftar
      </button>
    </div>
  </section>

  <section class="rounded-lg max-w-4xl mx-auto border border-slate-200 bg-white p-6 shadow-sm">
    <div v-if="isLoadingData" class="py-10 text-center text-xs text-slate-500">
      Memuat data form...
    </div>

    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Tahun Ajaran <span class="text-red-500">*</span>
        </label>
        <select v-model="form.academicYearId" required class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400">
          <option value="" disabled>-- Pilih Tahun Ajaran --</option>
          <option v-for="ay in academicYears" :key="ay.id" :value="ay.id">
            T.A {{ ay.name }} {{ ay.isActive ? '(Aktif)' : '' }}
          </option>
        </select>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Nama Kelas / Rombel <span class="text-red-500">*</span>
          </label>
          <input v-model="form.name" type="text" maxlength="50" placeholder="Contoh: X-A" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Tingkat Kelas <span class="text-red-500">*</span>
          </label>
          <select v-model.number="form.gradeLevel" required class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400">
            <option :value="10">Kelas X (Sepuluh)</option>
            <option :value="11">Kelas XI (Sebelas)</option>
            <option :value="12">Kelas XII (Dua Belas)</option>
          </select>
        </div>
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Kapasitas Maksimal Siswa
        </label>
        <input v-model.number="form.capacity" type="number" placeholder="Contoh: 36" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        <p class="mt-1 text-[11px] text-slate-400">
          Jumlah maksimal siswa yang dapat ditempatkan dalam kelas.
        </p>
      </div>

      <div ref="teacherDropdownRef" class="relative">
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Wali Kelas <span class="text-red-500">*</span>
        </label>
        <input v-model="teacherSearch" type="text" placeholder="Cari nama atau username guru..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" @focus="isTeacherDropdownOpen = true" @keydown.esc="isTeacherDropdownOpen = false"/>

        <div v-if="isTeacherDropdownOpen" class="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          <button v-for="teacher in filteredTeachers" :key="teacher.id" type="button" class="w-full px-3 py-2 text-left transition-colors hover:bg-slate-50 cursor-pointer" @click="selectTeacher(teacher)">
            <p class="text-xs font-medium text-slate-700">
              {{ teacher.name }}
            </p>
            <p class="text-[11px] text-slate-400">
              {{ teacher.username }}
            </p>
          </button>

          <p v-if="filteredTeachers.length === 0" class="px-3 py-3 text-center text-xs text-slate-400">
            Guru tidak ditemukan
          </p>
        </div>
      </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToList" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
          {{isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Kelas' }}
        </button>
      </div>
    </form>
  </section>
</template>