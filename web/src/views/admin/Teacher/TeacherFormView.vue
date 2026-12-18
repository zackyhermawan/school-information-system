<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CalendarDays, Clock, FileSpreadsheet, Import, Save, UserPlus } from 'lucide-vue-next'
import { getErrorMessage } from '../../../utils/errorMessage'
import { alertSuccess } from '../../../utils/alert'
import userService from '../../../services/user.service'
import type { UserById } from '../../../types/user'
import teacherService from '../../../services/teacher.service'
import type { CreateTeacherRequest } from '../../../types/teacher'

const route = useRoute()
const router = useRouter()

const isEditMode = computed(() => Boolean(route.params.id))
const teacherId = computed(() => String(route.params.id || ''))

const teacher = ref<UserById | null>(null)

const isLoading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const activeEnrollTab = ref<'manual' | 'import'>('manual')

const form = ref<CreateTeacherRequest>({
    name: '',
    username: '',
    birthDate: null,
    academicDegree: '',
    phone: '',
    address: ''
})

const goBack = () => {
    const returnTo = route.query.returnTo

    if (typeof returnTo === 'string' && returnTo.startsWith('/')) {
        router.replace(returnTo)
        return
    }

    router.replace({ name: 'admin-teachers' })
}

const fetchTeacher = async () => {
  try {
    isLoading.value = true
    
    teacher.value = await userService.getUserById(teacherId.value)

    form.value.name = teacher.value.name
    form.value.username = teacher.value.username
    form.value.birthDate = teacher.value.teacher.birthDate?.slice(0, 10) ?? null
    form.value.academicDegree = teacher.value.teacher.academicDegree ?? ""
    form.value.phone = teacher.value.teacher.phone ?? ""
    form.value.address = teacher.value.teacher.address ?? ""
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Gagal mengambil data guru.'
  } finally {
    isLoading.value = false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''

  if (!form.value.name) {
    errorMessage.value = 'Silahkan isi nama guru terlebih dahulu.'
    return
  }

  if (!form.value.username) {
    errorMessage.value = 'Silahkan isi NIP guru terlebih dahulu.'
    return
  }

  try {
    isSubmitting.value = true

    if (isEditMode.value) {
      await teacherService.updateTeacher(teacherId.value, {
        name: form.value.name,
        username: form.value.username,
        birthDate: normalizeBirthDate(form.value.birthDate),
        academicDegree: form.value.academicDegree,
        address: form.value.address,
        phone: form.value.phone
    })

      await alertSuccess('Berhasil memperbarui data guru')
    } else {
      await teacherService.createTeacher({
        name: form.value.name,
        username: form.value.username,
        birthDate: normalizeBirthDate(form.value.birthDate),
        academicDegree: form.value.academicDegree,
        address: form.value.address,
        phone: form.value.phone
      })

      await alertSuccess('Berhasil menambah data guru baru')
    }

    goBack()
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}

const normalizeBirthDate = (value?: string | null): string | null => {
    if (!value || value.trim() === '') {
        return null
    }
    return value
}

onMounted(async () => {
  if (isEditMode.value) {
    await fetchTeacher()
  }
})
</script>

<template>
    <section class="flex flex-col max-w-4xl mx-auto gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 class="text-xl font-semibold tracking-tight text-slate-900">
                {{ isEditMode ? 'Edit Data Guru' : 'Tambah Data Guru' }}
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
            Import Guru
        </button>
    </section>

    <section class="rounded-lg max-w-4xl mx-auto border border-slate-200 bg-white p-6 shadow-sm">
        <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
            Memuat data formulir...
        </div>

        <form v-else-if="activeEnrollTab === 'manual'" @submit.prevent="handleSubmit" class="space-y-5">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        NIP Guru <span class="text-red-500">*</span>
                    </label>
                    <input v-model="form.username" type="text" maxlength="50" placeholder="Contoh: 1234567" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        Nama Guru <span class="text-red-500">*</span>
                    </label>
                    <input v-model="form.name" type="text" maxlength="50" placeholder="Contoh: Sultan Zacky" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        Tanggal Lahir
                    </label>
                    <input v-model="form.birthDate" type="date" maxlength="50" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        Gelar Akademik
                    </label>
                    <input v-model="form.academicDegree" type="text" maxlength="50" placeholder="Contoh: S.Pd" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-medium text-slate-700">
                    Nomor Telepon
                </label>
                <input v-model="form.phone" type="text" maxlength="50" placeholder="Contoh: 0812345678" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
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
                    {{ isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Data Guru' }}
                </button>
            </div>
        </form>

        <div v-else class="space-y-5">
          <div class="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:bg-slate-100/50 transition-colors cursor-pointer">
            <Upload class="mx-auto h-10 w-10 text-slate-400" />
            <p class="mt-2 text-xs font-medium text-slate-700">Klik untuk upload file excel atau drag & drop di sini</p>
            <p class="mt-1 text-[11px] text-slate-400">Format yang didukung: .xlsx, .csv (Maksimal 5MB)</p>
          </div>

          <div class="flex items-center justify-between rounded-lg bg-slate-50 p-3 border border-slate-200">
            <div class="flex items-center gap-2.5">
              <FileSpreadsheet class="h-5 w-5 text-emerald-600" />
              <div>
                <p class="text-xs font-semibold text-slate-800">Template_Import_Guru.xlsx</p>
                <p class="text-[10px] text-slate-400">Gunakan format ini agar validasi berjalan lancar</p>
              </div>
            </div>
            <button class="text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer">Download Template</button>
          </div>

          <div class="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button type="button" class="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer">
              Batal
            </button>
            <button type="button" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
              Upload & Proses Data
            </button>
          </div>
        </div>
    </section>
</template>
