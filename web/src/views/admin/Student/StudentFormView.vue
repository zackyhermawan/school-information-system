<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, FileSpreadsheet, Import, Upload, UserPlus } from 'lucide-vue-next'
import { getErrorMessage } from '../../../utils/errorMessage'
import { alertError, alertSuccess } from '../../../utils/alert'
import userService from '../../../services/user.service'
import type { UserById } from '../../../types/user'
import studentService from '../../../services/student.service'

const route = useRoute()
const router = useRouter()

const isEditMode = computed(() => Boolean(route.params.id))
const studentId = computed(() => String(route.params.id || ''))

const student = ref<UserById | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const isLoading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const selectedFile = ref<File | null>(null)
const isImporting = ref(false)
const activeEnrollTab = ref<'manual' | 'import'>('manual')

const form = ref({
    name: '',
    username: '',
    birthDate: '',
    address: ''
})

const goBack = () => {
    const returnTo = route.query.returnTo

    if (typeof returnTo === 'string' && returnTo.startsWith('/')) {
        router.replace(returnTo)
        return
    }

    router.replace({ name: 'admin-students' })
}

const fetchStudent = async () => {
  try {
    isLoading.value = true

    student.value = await userService.getUserById(studentId.value)

    form.value.name = student.value.name
    form.value.username = student.value.username
    form.value.birthDate = student.value.student.birthDate?.slice(0, 10) ?? ""
    form.value.address = student.value.student.address ?? ""
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Gagal mengambil data siswa.'
  } finally {
    isLoading.value = false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''

  if (!form.value.name) {
    errorMessage.value = 'Silahkan isi nama siswa terlebih dahulu.'
    return
  }

  if (!form.value.username) {
    errorMessage.value = 'Silahkan isi NISN siswa terlebih dahulu.'
    return
  }

  try {
    isSubmitting.value = true

    if (isEditMode.value) {
      await studentService.updateStudent(studentId.value, {
        name: form.value.name,
        username: form.value.username,
        birthDate: form.value.birthDate,
        address: form.value.address
      })

      await alertSuccess('Berhasil memperbarui data siswa')
    } else {
      await studentService.createStudent({
        name: form.value.name,
        username: form.value.username,
        birthDate: form.value.birthDate,
        address: form.value.address
      })

      await alertSuccess('Berhasil mengatur data siswa baru')
    }

    goBack()
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}

const triggerFilePicker = () => {
    fileInputRef.value?.click()
}

const handleFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    selectedFile.value = target.files?.[0] || null
}

const handleImportStudents = async () => {
    if (!selectedFile.value) {
        alertError('Silakan pilih file Excel terlebih dahulu.')
        return
    }

    errorMessage.value = ''

    try {
        isImporting.value = true

        await studentService.importStudents(selectedFile.value)

        await alertSuccess('Berhasil menambahkan data via import excel')

        goBack()
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    } finally {
        isImporting.value = false
    }
}

onMounted(async () => {
  if (isEditMode.value) {
    await fetchStudent()
  }
})
</script>

<template>
    <section class="flex flex-col max-w-4xl mx-auto gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 class="text-xl font-semibold tracking-tight text-slate-900">
                {{ isEditMode ? 'Edit Data Siswa' : 'Tambah Data Siswa' }}
            </h1>
        </div>

        <div>
            <button type="button" @click="goBack" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                <ArrowLeft class="h-4 w-4" />
                Kembali ke Daftar
            </button>
        </div>
    </section>

    <section v-if="!isEditMode" class="mt-6 flex items-center gap-6 border-b border-slate-200 max-w-4xl mx-auto">
        <button type="button" @click="activeEnrollTab = 'manual'" :class="[activeEnrollTab === 'manual' ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700', 'pb-3 border-b-2 text-xs transition-all flex items-center gap-2 cursor-pointer']">
            <UserPlus class="h-4 w-4" />
            Input Manual
        </button>

        <button type="button" @click="activeEnrollTab = 'import'" :class="[activeEnrollTab === 'import' ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700', 'pb-3 border-b-2 text-xs transition-all flex items-center gap-2 cursor-pointer']">
            <Import class="h-4 w-4" />
            Import Siswa
        </button>
    </section>

    <section class="mt-6 rounded-lg max-w-4xl mx-auto border border-slate-200 bg-white p-6 shadow-sm">
        <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
            Memuat data form...
        </div>

        <form v-else-if="activeEnrollTab === 'manual'" @submit.prevent="handleSubmit" class="space-y-5">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        NISN Siswa <span class="text-red-500">*</span>
                    </label>
                    <input v-model="form.username" type="text" maxlength="50" placeholder="Contoh: 1234567" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        Nama Siswa <span class="text-red-500">*</span>
                    </label>
                    <input v-model="form.name" type="text" maxlength="50" placeholder="Contoh: Sultan Zacky" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-medium text-slate-700">
                    Tanggal Lahir
                </label>
                <input v-model="form.birthDate" type="date" maxlength="50" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-medium text-slate-700">
                    Alamat
                </label>
                <textarea v-model="form.address" rows="3" type="text" maxlength="50" placeholder="Contoh: Masukkan alamat" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"></textarea>
            </div>

            <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
                {{ errorMessage }}
            </div>

            <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button type="button" @click="goBack" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
                    Batal
                </button>

                <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                    {{ isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Data Siswa' }}
                </button>
            </div>
        </form>

        <div v-else class="space-y-5">
          <div
            role="button"
            tabindex="0"
            @click="triggerFilePicker"
            @keydown.enter.prevent="triggerFilePicker"
            @keydown.space.prevent="triggerFilePicker"
            class="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:bg-slate-100/50 transition-colors cursor-pointer"
          >
            <Upload class="mx-auto h-10 w-10 text-slate-400" />
            <p class="mt-2 text-xs font-medium text-slate-700">
              {{ selectedFile ? selectedFile.name : 'Klik untuk upload file excel atau drag & drop di sini' }}
            </p>
            <p class="mt-1 text-[11px] text-slate-400">Format yang didukung: .xlsx, .xls, .csv (Maksimal 5MB)</p>
            <input ref="fileInputRef" type="file" accept=".xlsx,.xls,.csv" class="hidden" @change="handleFileChange" />
          </div>

          <div class="flex items-center justify-between rounded-lg bg-slate-50 p-3 border border-slate-200">
            <div class="flex items-center gap-2.5">
              <FileSpreadsheet class="h-5 w-5 text-emerald-600" />
              <div>
                <p class="text-xs font-semibold text-slate-800">Template_Import_Siswa.xlsx</p>
                <p class="text-[10px] text-slate-400">Gunakan format ini agar validasi berjalan lancar</p>
              </div>
            </div>
            <button type="button" class="text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer">Download Template</button>
          </div>

          <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
            {{ errorMessage }}
          </div>

          <div class="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button type="button" @click="goBack" :disabled="isImporting" class="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
              Batal
            </button>
            <button type="button" @click="handleImportStudents" :disabled="!selectedFile || isImporting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
              {{ isImporting ? 'Mengupload...' : 'Upload & Proses Data' }}
            </button>
          </div>
        </div>
    </section>
</template>