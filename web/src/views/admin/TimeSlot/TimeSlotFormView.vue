<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { alertError, alertSuccess } from '../../../utils/alert'
import { getErrorMessage } from '../../../utils/errorMessage'
import type { CreateTimeSlotRequest, TimeSlot, UpdateTimeSlotRequest } from '../../../types/time-slot'
import timeSlotService from '../../../services/time-slot.service'

const route = useRoute()
const router = useRouter()

const timeSlotId = computed(() => {
  const id = route.params.id
  return typeof id === 'string' && id.trim() !== '' ? id : null
})

const isEditMode = computed(() => Boolean(timeSlotId.value))

const isLoadingData = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const form = ref<CreateTimeSlotRequest>({
  name: '',
  startTime: '',
  endTime: '',
  isBreak: false
})

const fetchTimeSlotDetail = async () => {
    try {
        isLoadingData.value = true
        errorMessage.value = ''

        if (!timeSlotId.value) return
      
        const result = await timeSlotService.getTimeSlotById(timeSlotId.value)
        const detail: TimeSlot = result.data
      
        form.value = {
          name: detail.name,
          startTime: detail.startTime,
          endTime: detail.endTime,
          isBreak: detail.isBreak
        }
    } catch (error) {
        const message = getErrorMessage(error)
        errorMessage.value = message
        alertError(message)
    } finally {
        isLoadingData.value = false
    }
}

const buildPayload = (): CreateTimeSlotRequest => {
  return {
    name: form.value.name.trim(),
    startTime: form.value.startTime.trim(),
    endTime: form.value.endTime.trim(),
    isBreak: form.value.isBreak 
  }
}

const goBackToList = () => {
  router.push({ name: 'admin-time-slots' })
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true
    errorMessage.value = ''

    if (!form.value.name) {
      errorMessage.value = 'Silakan isi nama sesi terlebih dahulu.'
      return
    }

    if (!form.value.startTime) {
      errorMessage.value = 'Silakan isi waktu mulai terlebih dahulu.'
      return
    }

    if (!form.value.endTime) {
      errorMessage.value = 'Silakan isi waktu berakhir terlebih dahulu.'
      return
    }

    const payload = buildPayload()

    if (isEditMode.value && timeSlotId.value) {
      const updatePayload: UpdateTimeSlotRequest = payload
      await timeSlotService.updateTimeSlot(timeSlotId.value, updatePayload)
      await alertSuccess('Berhasil memperbarui data sesi')
    } else {
      await timeSlotService.createTimeSlot(payload)
      await alertSuccess('Berhasil menambahkan data sesi baru')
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

onMounted(fetchTimeSlotDetail)
</script>

<template>
  <section class="flex flex-col max-w-4xl mx-auto gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        {{ isEditMode ? 'Edit Sesi' : 'Tambah Sesi' }}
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
        <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
                Nama Sesi <span class="text-red-500">*</span>
            </label>
            <input v-model="form.name" type="text" maxlength="50" placeholder="Jam ke-1" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Waktu Mulai <span class="text-red-500">*</span>
          </label>
          <input v-model="form.startTime" type="time" maxlength="50" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>
        
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">
            Waktu Berakhir <span class="text-red-500">*</span>
          </label>
          <input v-model="form.endTime" type="time" maxlength="50" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
        </div>
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">
          Apakah sesi istirahat?
        </label>
        <select v-model="form.isBreak" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400">
            <option :value="true">Ya</option>
            <option :value="false">Tidak</option>
        </select>
      </div>

      <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
        {{ errorMessage }}
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button type="button" @click="goBackToList" :disabled="isSubmitting" class="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
          Batal
        </button>

        <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
          {{isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Sesi' }}
        </button>
      </div>
    </form>
  </section>
</template>