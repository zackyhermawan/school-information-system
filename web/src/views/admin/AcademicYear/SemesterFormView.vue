<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CalendarRange, UserCheck } from 'lucide-vue-next'
import { getErrorMessage } from '../../../utils/errorMessage.ts'
import type { AcademicYear } from '../../../types/academic-year.ts'
import academicYearService from '../../../services/academic-year.service.ts'
import semesterService from '../../../services/semester.service.ts'
import type { Semester, SemesterType } from '../../../types/semester.ts'
import { alertSuccess } from '../../../utils/alert.ts'
import { formatDate } from '../../../utils/formatDate.ts'

const route = useRoute()
const router = useRouter()

const isEditMode = computed(() => Boolean(route.params.id))
const semesterId = computed(() => String(route.params.id || ''))
const semester = ref<Semester | null>(null)

const academicYearId = computed(() => String(route.query.academicYearId || ''))
const academicYear = ref<AcademicYear | null>(null)

const isLoadingSemester = ref(false)
const isLoadingAcademicYear = ref(false)
const isLoading = computed(() => {
    return (
        isLoadingSemester.value || isLoadingAcademicYear.value
    )
})

const isSubmitting = ref(false)
const errorMessage = ref('')

const form = ref({
    name: '',
    type: 'ODD' as SemesterType,
    startDate: '',
    endDate: ''
})

const fetchAcademicYear = async () => {
    if (!academicYearId.value) return

    try {
        isLoadingAcademicYear.value = true

        const response = await academicYearService.getAcademicYearById(academicYearId.value)
        academicYear.value = response.data
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    } finally {
        isLoadingAcademicYear.value = false
    }
}

const fetchSemester = async () => {
    if (!isEditMode.value) return

    try {
        isLoadingSemester.value = true

        const response = await semesterService.getSemesterById(semesterId.value)
        semester.value = response.data
        
        form.value.name = response.data.name
        form.value.startDate = response.data.startDate.slice(0, 10)
        form.value.endDate = response.data.endDate.slice(0, 10)
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    } finally {
        isLoadingSemester.value = false
    }
}

const goBackToDetail = () => {
    router.push({
        name: 'admin-semesters',
        params: {
            id: academicYearId.value
        }
    })
}

const handleSubmit = async () => {
    errorMessage.value = ''

    if (!form.value.name) {
        errorMessage.value = "Masukan nama semester terlebih dahulu"
        return
    }

    if (!form.value.startDate) {
        errorMessage.value = "Masukan tanggal mulai terlebih dahulu"
        return
    }

    if (!form.value.endDate) {
        errorMessage.value = "Masukan tanggal berakhir terlebih dahulu"
        return
    }

    try {
        isSubmitting.value = true

        if (isEditMode.value) {
            await semesterService.updateSemester(semesterId.value, {
                name: form.value.name,
                startDate: form.value.startDate,
                endDate: form.value.endDate
            })

            alertSuccess('Berhasil memperbarui data semester')
        } else {
            await semesterService.createSemester({
                academicYearId: academicYearId.value,
                type: form.value.type,
                name: form.value.name,
                startDate: form.value.startDate,
                endDate: form.value.endDate
            })

            alertSuccess('Berhasil menambahkan data semester baru')
        }

        goBackToDetail()
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    } finally {
        isSubmitting.value = false
    }
}

onMounted(async() => {
    if (isEditMode.value) {
        await fetchSemester()
    }

    await fetchAcademicYear()
})
</script>

<template>
    <section class="space-y-4 max-w-4xl mx-auto">
        <button @click="goBackToDetail" class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
            <ArrowLeft class="h-4 w-4" />
            Kembali ke Detail Tahun Ajaran
        </button>

        <div v-if="academicYear" class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div>
                <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <CalendarRange class="h-5 w-5" />
                    </div>

                    <div>
                        <p class="text-xs font-medium text-slate-500">
                            Tahun Ajaran
                        </p>
                        <h1 class="text-xl font-bold tracking-tight text-slate-900">
                            {{ academicYear.name }}
                        </h1>
                    </div>
                </div>

                <p class="mt-3 text-xs text-slate-500 flex items-center gap-2">
                    <CalendarDays class="h-3.5 w-3.5 text-slate-400" />
                    {{ formatDate(academicYear.startDate) }} - {{ formatDate(academicYear.endDate) }}
                </p>
            </div>

            <div>
                <span :class="academicYear.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'" class="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold">
                    {{ academicYear.isActive ? 'Aktif' : 'Tidak Aktif' }}
                </span>
            </div>
        </div>
    </section>


  <section class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-4xl mx-auto">
    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
      Memuat data formulir...
    </div>

    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Nama Semester <span class="text-red-500">*</span>
        </label>

        <input v-model="form.name" type="text" placeholder="Contoh: Semester 1" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
                Tanggal Mulai <span class="text-red-500">*</span>
            </label>

            <input v-model="form.startDate" type="date" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>

        <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
                Tanggal Berakhir <span class="text-red-500">*</span>
            </label>

            <input v-model="form.endDate" type="date" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>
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