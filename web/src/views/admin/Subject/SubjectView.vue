<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { BookOpen, Plus, Search, Edit3, Trash2, Layers, Clock, Power } from 'lucide-vue-next'
import type { Subject, SubjectQuery } from '../../../types/subject'
import subjectService from '../../../services/subject.service'
import { getErrorMessage } from '../../../utils/errorMessage'
import { useRouter } from 'vue-router'
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert'

const router = useRouter()

const subjects = ref<Subject[]>([])
const searchQuery = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const selectedStatus = ref('')
const updatingStatusId = ref<string | null>(null)

const fetchSubjects = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const params: SubjectQuery = {}

    if (searchQuery.value.trim() !== '') {
      params.search = searchQuery.value.trim()
    }

    if (selectedStatus.value !== '') {
      params.isActive = selectedStatus.value === 'true'
    }

    const result = await subjectService.getSubjects(params)
    subjects.value = result.data
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const goToCreate = () => {
  router.push({ name: 'admin-subject-create' })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-subject-edit',
    params: { id },
  })
}

const handleUpdateStatus = async (subject: Subject) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${subject.isActive ? "Menonaktifkan" : "Mengaktifkan"} mata pelajaran ${subject.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = subject.id

    await subjectService.updateStatusSubject(subject.id)

    await fetchSubjects()
    await alertSuccess(`Status mata pelajaran ${subject.name} berhasil diubah menjadi ${subject.isActive === false ? "Aktif" : "Non Aktif"}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    updatingStatusId.value = null
  }
}

watch(searchQuery, (_, __, onCleanup) => {
    const timeout = setTimeout(() => {
        fetchSubjects();
    }, 500);

    onCleanup(() => clearTimeout(timeout));
});

watch(selectedStatus, () => {
    fetchSubjects();
});

onMounted(fetchSubjects)
</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Mata Pelajaran
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Kelola kurikulum mata pelajaran, kelompok studi, dan alokasi jam belajar per minggu.
      </p>
    </div>

    <div class="flex items-center gap-2.5">
      <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <Plus class="h-4 w-4" />
        Tambah Mata Pelajaran
      </button>
    </div>
  </section>

  <section class="grid grid-cols-1 gap-4 sm:grid-cols-3">
    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Total Mata Pelajaran</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1"> Mapel Aktif</h3>
      </div>
      <div class="rounded-lg bg-slate-100 p-2 text-slate-600">
        <BookOpen class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Kelompok Wajib (A)</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">

        </h3>
      </div>
      <div class="rounded-lg bg-teal-50 p-2 text-teal-700 border border-teal-100">
        <Layers class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Peminatan / Kejuruan</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">
        </h3>
      </div>
      <div class="rounded-lg bg-slate-100 p-2 text-slate-600">
        <Clock class="h-5 w-5" />
      </div>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
    <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:w-80">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
          <Search class="h-4 w-4" />
        </span>
        <input v-model="searchQuery" type="text" placeholder="Cari nama atau kode mapel..." class="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"/>
      </div>

      <div class="flex items-center gap-2.5">
        <select v-model="selectedStatus" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer">
          <option value="">Status</option>
          <option value="true">Aktif</option>
          <option value="false">Non Aktif</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">Kode & Mata Pelajaran</th>
            <th scope="col" class="px-3 py-3.5">Deskripsi Singkat</th>
            <th scope="col" class="px-3 py-3.5 text-center">Status</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isLoading">
            <td colspan="5" class="py-8 text-center text-slate-400">Memuat data mata pelajaran...</td>
          </tr>
          <tr v-if="subjects.length === 0">
            <td colspan="5" class="py-8 text-center text-slate-400">Tidak ada data mata pelajaran yang ditemukan.</td>
          </tr>
          <tr v-for="subject in subjects" :key="subject.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-semibold text-slate-900">
                <p class="font-medium text-slate-900">{{ subject.name }}</p>
                <p class="mt-0.5 text-[11px] text-slate-400">Kode: {{ subject.code }}</p>
            </td>
            
            <td class="px-3 py-3.5 text-slate-600 max-w-xs truncate">
              {{ subject.description?.trim() || '-' }}
            </td>

            <td class="px-3 py-3.5 text-center font-semibold text-slate-800">
              <span v-if="subject.isActive" class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                  Aktif
              </span>
              <span v-else class="inline-flex items-center gap-1.5 rounded-full border border-slate-200/60 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  Nonaktif
              </span>
            </td>

            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-1.5">
                <button @click="goToEdit(subject.id)" title="Edit Mapel" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                  <Edit3 class="h-4 w-4" />
                </button>
                <button @click="handleUpdateStatus(subject)" :disabled="updatingStatusId === subject.id" :title="subject.isActive ? 'Nonaktifkan' : 'Aktifkan'" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50">
                  <Power class="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  
</template>