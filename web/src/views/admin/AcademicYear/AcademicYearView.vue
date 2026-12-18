<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Calendar, Plus, Search, X, Eye, CheckCircle2, Clock, Layers, CalendarDays, Edit3, Power } from 'lucide-vue-next'
import type { AcademicQuery, AcademicYear, CreateAcademicYearRequest, UpdateAcademicYearRequest } from '../../../types/academic-year';
import academicYearService from '../../../services/academic-year.service';
import { getErrorMessage } from '../../../utils/errorMessage';
import { formatDate } from '../../../utils/formatDate';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import { useRouter } from 'vue-router';
import { useAcademicYearStore } from '../../../stores/academic-year.store';

const router = useRouter()

const academicYearStore = useAcademicYearStore()

const academicYears = ref<AcademicYear[]>([]);
const isLoading = ref(false);
const errorMessage = ref('')
const updatingStatusId = ref<string | null>(null)
const selectedStatus = ref('');

const fetchAcademicYears = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const params: AcademicQuery = {}

    if (selectedStatus.value !== '') {
      params.isActive = selectedStatus.value === 'true'
    }

    const result = await academicYearService.getAcademicYears(params)

    academicYears.value = result.data

  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const handleUpdateStatus = async (academicYear: AcademicYear) => {

  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${academicYear.isActive ? 'mengaktifkan' : 'menonaktifkan'} tahun ajaran ${academicYear.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = academicYear.id

    await academicYearStore.activateAcademicYear(academicYear.id)

    await fetchAcademicYears()
    await alertSuccess(`Status tahun ajaran ${academicYear.name} berhasil diubah menjadi ${academicYear.isActive === false ? "Aktif" : "Non Aktif"}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    updatingStatusId.value = null
  }
}

const goToCreate = () => {
  router.push({
    name: 'admin-academic-year-create'
  })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-academic-year-edit',
    params: { id }
  })
}

const goToSemester = async (id: string) => {
  router.push({
    name: 'admin-semesters',
    params: {
      id
    }
  })
}

watch(selectedStatus, () => {
    fetchAcademicYears();
});

onMounted(fetchAcademicYears)
</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Tahun Ajaran & Semester
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Kelola siklus tahun ajaran sekolah serta pembagian semester aktif.
      </p>
    </div>

    <div class="flex items-center gap-2.5">
      <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <Plus class="h-4 w-4" />
        Tambah Tahun Ajaran
      </button>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
    <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row justify-end">
        <div class="flex items-center gap-2.5">
            <select v-model="selectedStatus" class="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400">
                <option value="">Semua Status</option>
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
            </select>
        </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">Tahun Ajaran</th>
            <th scope="col" class="px-3 py-3.5">Tanggal Mulai</th>
            <th scope="col" class="px-3 py-3.5">Tanggal Selesai</th>
            <th scope="col" class="px-3 py-3.5">Status Sistem</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isLoading">
              <td colspan="5" class="px-5 py-10 text-center text-slate-500">Memuat data tahun ajaran...</td>
          </tr>

          <tr v-else-if="academicYears.length === 0">
              <td colspan="5" class="px-5 py-10 text-center text-slate-500">Data tahun ajaran tidak ditemukan.</td>
          </tr>
          
          <tr v-for="ay in academicYears" :key="ay.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-semibold text-slate-900 flex items-center gap-2.5">
              <CalendarDays class="h-4 w-4 text-teal-600" />
              {{ ay.name }}
            </td>

            <td class="px-3 py-3.5 text-slate-600">
              {{ formatDate(ay.startDate) }}
            </td>
            
            <td class="px-3 py-3.5 text-slate-600">
              {{ formatDate(ay.endDate) }}
            </td>

            <td class="px-3 py-3.5">
              <span v-if="ay.isActive === true" class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200/60">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                Aktif Berjalan
              </span>
              <span v-else class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                <span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
                Arsip / Selesai
              </span>
            </td>

            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-1.5">
                <button @click="goToSemester(ay.id)" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer">
                  <Eye class="h-3.5 w-3.5 text-slate-400" />
                  Semester
                </button>
  
                <button @click="goToEdit(ay.id)" title="Edit data orang tua" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
                  <Edit3 class="h-4 w-4" />
                </button>
  
                <button @click="handleUpdateStatus(ay)" title="Aktifkan" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50" :class="ay.isActive ? 'hidden' : ''">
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