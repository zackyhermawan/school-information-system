<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowRightLeft } from 'lucide-vue-next'
import type { ClassGroup, ClassGroupQuery } from '../../../types/class-group.ts'
import classGroupService from '../../../services/class-group.service.ts'
import studentEnrollmentService from '../../../services/student-enrollment.service.ts'
import type { TransferEnrollment } from '../../../types/student-enrollment.ts'
import { getErrorMessage } from '../../../utils/errorMessage.ts'
import { alertError, alertSuccess } from '../../../utils/alert.ts'

const route = useRoute()
const router = useRouter()

const classId = route.params.id as string
const enrollmentId = route.params.enrollmentId as string

const classGroups = ref<ClassGroup[]>([])
const newClassGroupId = ref('')
const sourceClassGroup = ref<ClassGroup | null>(null)

const isLoading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const resolveAcademicYearId = async (): Promise<string | null> => {
  const queryAcademicYearId = route.query.academicYearId
  if (typeof queryAcademicYearId === 'string' && queryAcademicYearId.trim() !== '') {
    return queryAcademicYearId.trim()
  }

  const classResponse = await classGroupService.getClassGroupById(classId)

  console.log(classResponse)
  return classResponse.data?.academicYearId ?? null
}

const targetClassOptions = computed(() => {
  return classGroups.value.filter((cg) => cg.id !== classId)
})

const fetchClassGroupsByAcademicYear = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const academicYearId = await resolveAcademicYearId()

    if (!academicYearId) {
      errorMessage.value = 'Tahun ajaran tidak ditemukan.'
      return
    }

    const params: ClassGroupQuery = {
      academicYearId
    }

    const response = await classGroupService.getClassGroups(params)

    classGroups.value = response.data
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isLoading.value = false
  }
}

const fetchSourceClassGroup = async () => {
  try {
    const response = await classGroupService.getClassGroupById(classId)

    sourceClassGroup.value = response.data
  } catch (error) {
    console.error('Gagal mengambil kelas asal:', error)
  }
}

const goBackToDetail = () => {
  router.push({ name: 'admin-class-group-detail', params: { id: classId } })
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!newClassGroupId.value) {
      errorMessage.value = 'Silakan pilih kelas tujuan terlebih dahulu.'
      return
    }

    const payload: TransferEnrollment = {
      newClassGroupId: newClassGroupId.value
    }

    await studentEnrollmentService.transferStudentEnrollment(enrollmentId, payload)
    await alertSuccess('Berhasil memindahkan siswa ke kelas tujuan')
    goBackToDetail()
  } catch (error) {
    const message = getErrorMessage(error)
    errorMessage.value = message
    alertError(message)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  fetchClassGroupsByAcademicYear(),
  fetchSourceClassGroup()
})
</script>

<template>
  <section class="space-y-4 max-w-4xl mx-auto">
    <button @click="goBackToDetail" class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
      <ArrowLeft class="h-4 w-4" /> Kembali ke Detail Kelas
    </button>

    <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h1 class="text-xl font-bold tracking-tight text-slate-900">
        Transfer Siswa ke Kelas Lain
      </h1>
      <p class="mt-1 text-xs text-slate-500">
        Pilih kelas tujuan pada tahun ajaran yang sama untuk memindahkan siswa.
      </p>
    </div>
  </section>

  <div v-if="sourceClassGroup" class="rounded-lg border border-slate-200 bg-slate-50 p-4 max-w-4xl mx-auto">
      <p class="text-xs font-semibold text-slate-500 mb-2">
          INFORMASI KELAS ASAL
      </p>

      <div class="flex items-center justify-between">
          <div>
          <h3 class="text-sm font-semibold text-slate-900">
              Rombel {{ sourceClassGroup.name }}
          </h3>

          <p class="mt-1 text-xs text-slate-500">
              Kelas {{ sourceClassGroup.gradeLevel }} · Tahun Ajaran {{ sourceClassGroup.academicYear.name }}
          </p>
          </div>

          <span class="rounded-md bg-white border border-slate-200 px-2.5 py-1 text-xs text-slate-600">
          Kelas Asal
          </span>
      </div>
  </div>

  <section class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-4xl mx-auto">
    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
      Memuat daftar kelas...
    </div>


    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Pilih Kelas Tujuan <span class="text-red-500">*</span>
        </label>

        <select v-model="newClassGroupId" required class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer">
          <option value="" disabled>-- Pilih Kelas Tujuan --</option>
          <option v-for="cg in targetClassOptions" :key="cg.id" :value="cg.id">
            {{ cg.name }} (Tingkat {{ cg.gradeLevel }} • {{ cg._count.enrollments }}/{{ cg.capacity === null ? '∞' : cg.capacity }} siswa)
          </option>
        </select>

        <p v-if="targetClassOptions.length === 0" class="mt-1 text-[11px] text-amber-600">
          Tidak ada kelas tujuan lain pada tahun ajaran ini.
        </p>
      </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToDetail" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="submit" :disabled="isSubmitting || targetClassOptions.length === 0" class="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
          <ArrowRightLeft class="h-3.5 w-3.5" />
          {{ isSubmitting ? 'Memindahkan...' : 'Simpan Transfer' }}
        </button>
      </div>
    </form>
  </section>
</template>