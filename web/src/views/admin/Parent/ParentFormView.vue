<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { getErrorMessage } from '../../../utils/errorMessage'
import { alertSuccess } from '../../../utils/alert'
import userService from '../../../services/user.service'
import type { UserById } from '../../../types/user'
import parentStudentService from '../../../services/parent-student.service'

const route = useRoute()
const router = useRouter()

const isEditMode = computed(() => Boolean(route.params.id))
const parentId = computed(() => String(route.params.id || ''))

const parent = ref<UserById | null>(null)

const isLoading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const form = ref({
    name: '',
    username: '',
    address: ''
})

const goBack = () => {
    const returnTo = route.query.returnTo

    if (typeof returnTo === 'string' && returnTo.startsWith('/')) {
        router.replace(returnTo)
        return
    }

    router.replace({ name: 'admin-parents' })
}

const fetchParent = async () => {
  try {
    isLoading.value = true
    
    parent.value = await userService.getUserById(parentId.value)

    form.value.name = parent.value.name
    form.value.username = parent.value.username
    form.value.address = parent.value.parent.address ?? ""
  } catch (error: any) {
    console.log(getErrorMessage(error))
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''

  if (!form.value.name) {
    errorMessage.value = 'Silahkan isi nama orang tua/wali terlebih dahulu.'
    return
  }

  if (!form.value.username) {
    errorMessage.value = 'Silahkan isi nomor telepon terlebih dahulu.'
    return
  }

  try {
    isSubmitting.value = true

    if (isEditMode.value) {
      await parentStudentService.updateParent(parentId.value, {
        name: form.value.name,
        username: form.value.username,
        address: form.value.address,
    })

      await alertSuccess('Berhasil memperbarui data orang tua')
    } else {
      await parentStudentService.createParent({
        name: form.value.name,
        username: form.value.username,
        address: form.value.address
      })

      await alertSuccess('Berhasil menambah data guru orang tua')
    }

    goBack()
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  if (isEditMode.value) {
    await fetchParent()
  }
})
</script>

<template>
    <section class="flex flex-col max-w-4xl mx-auto gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 class="text-xl font-semibold tracking-tight text-slate-900">
                {{ isEditMode ? 'Edit Data Orang Tua/Wali' : 'Tambah Data Orang Tua/Wali' }}
            </h1>
        </div>

        <div>
            <button type="button" @click="goBack" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                <ArrowLeft class="h-4 w-4" />
                Kembali ke Daftar
            </button>
        </div>
    </section>

    <section class="rounded-lg max-w-4xl mx-auto border border-slate-200 bg-white p-6 shadow-sm">
        <div v-if="isLoading" class="py-10 text-center text-xs text-slate-500">
            Memuat data formulir...
        </div>

        <form v-else @submit.prevent="handleSubmit" class="space-y-5">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        Nomor Telepon <span class="text-red-500">*</span>
                    </label>
                    <input v-model="form.username" type="text" maxlength="50" placeholder="Contoh: 1234567" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-medium text-slate-700">
                        Nama Orang Tua/Wali <span class="text-red-500">*</span>
                    </label>
                    <input v-model="form.name" type="text" maxlength="50" placeholder="Contoh: Sultan Zacky" class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"/>
                </div>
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
                    {{ isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Data Orang Tua' }}
                </button>
            </div>
        </form>
    </section>
</template>
