<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { alertError, alertSuccess } from '../../../utils/alert'
import { getErrorMessage } from '../../../utils/errorMessage'
import type { CreateSubjectRequest, Subject, UpdateSubjectRequest } from '../../../types/subject'
import subjectService from '../../../services/subject.service'

const route = useRoute()
const router = useRouter()

const subjectId = computed(() => {
  const id = route.params.id
  return typeof id === 'string' && id.trim() !== '' ? id : null
})

const isEditMode = computed(() => Boolean(subjectId.value))

const isLoadingData = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const form = ref<CreateSubjectRequest>({
  name: '',
  code: '',
  description: ''
})

const fetchSubjectDetail = async () => {
    try {
        isLoadingData.value = true
        errorMessage.value = ''

        if (!subjectId.value) return
      
        const result = await subjectService.getSubjectById(subjectId.value)
        const detail: Subject = result.data
      
        form.value = {
          name: detail.name,
          code: detail.code,
          description: detail.description
        }
    } catch (error) {
        const message = getErrorMessage(error)
        errorMessage.value = message
        alertError(message)
    } finally {
        isLoadingData.value = false
    }
}

const buildPayload = (): CreateSubjectRequest => {
  return {
    name: form.value.name.trim(),
    code: form.value.code.trim(),
    description: form.value.description 
  }
}

const goBackToList = () => {
  router.push({ name: 'admin-subjects' })
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!form.value.name) {
      errorMessage.value = 'Silakan isi nama kelas terlebih dahulu.'
      return
    }

    if (!form.value.code) {
      errorMessage.value = 'Silakan isi kode kelas terlebih dahulu.'
      return
    }

    const payload = buildPayload()

    if (isEditMode.value && subjectId.value) {
      const updatePayload: UpdateSubjectRequest = payload
      await subjectService.updateSubject(subjectId.value, updatePayload)
      await alertSuccess('Berhasil memperbarui data mata pelajaran')
    } else {
      await subjectService.createSubject(payload)
      await alertSuccess('Berhasil menambahkan data mata pelajaran baru')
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

onMounted(fetchSubjectDetail)
</script>

<template>
  <section class="flex flex-col max-w-4xl mx-auto gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        {{ isEditMode ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran' }}
      </h1>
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
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
                Kode Mata Pelajaran <span class="text-red-500">*</span>
            </label>
            <input v-model="form.code" type="text" maxlength="50" placeholder="MP-001" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Nama Mata Pelajaran <span class="text-red-500">*</span>
          </label>
          <input v-model="form.name" type="text" maxlength="50" placeholder="Contoh: Matematika" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>

      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Deskripsi Mata Kuliah (Opsional)
        </label>
        <textarea v-model="form.description" rows="3" type="text" placeholder="Deskripsi Mata Kuliah..." class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"></textarea>
      </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToList" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
          {{isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Mata Pelajaran' }}
        </button>
      </div>
    </form>
  </section>
</template>