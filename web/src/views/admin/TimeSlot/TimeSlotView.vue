<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Clock, Plus, Edit3, Trash2, Coffee, CheckCircle2 } from 'lucide-vue-next'
import type { TimeSlot } from '../../../types/time-slot'
import timeSlotService from '../../../services/time-slot.service'
import { getErrorMessage } from '../../../utils/errorMessage'
import { useRouter } from 'vue-router'
import { alertConfirm, alertSuccess } from '../../../utils/alert'

const router = useRouter()

const isLoading = ref(false)
const timeSlots = ref<TimeSlot[]>([])
const errorMessage = ref('')

const fetchTimeSlots = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ""

    const result = await timeSlotService.getTimeSlots()
    timeSlots.value = result.data

  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const goToCreate = () => {
  router.push({
    name: 'admin-time-slot-create'
  })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-time-slot-edit',
    params: { id }
  })
}

const handleDelete = async (timeSlot: TimeSlot) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin menghapus sesi ${timeSlot.name}?`)

  if (!confirmation.isConfirmed) return
  try {
    await timeSlotService.deleteTimeSlot(timeSlot.id)

    await fetchTimeSlots()
    alertSuccess('Berhasil menghapus sesi')
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  }
}

onMounted(fetchTimeSlots)
</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Jam Pelajaran & Waktu Sesi
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Kelola kerangka waktu harian sekolah, jam pelajaran efektif, dan jadwal istirahat.
      </p>
    </div>

    <div class="flex items-center gap-2.5">
      <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <Plus class="h-4 w-4" />
        Tambah Slot Waktu
      </button>
    </div>
  </section>

  <section class="grid grid-cols-1 gap-4 sm:grid-cols-3">
    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Total Sesi Waktu</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">{{ timeSlots.length }} Sesi Terdaftar</h3>
      </div>
      <div class="rounded-lg bg-slate-100 p-2 text-slate-600">
        <Clock class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Jam Efektif</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">
          {{ timeSlots.filter(ts => !ts.isBreak).length }} Sesi
        </h3>
      </div>
      <div class="rounded-lg bg-teal-50 p-2 text-teal-700 border border-teal-100">
        <CheckCircle2 class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Sesi Istirahat</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">
          {{ timeSlots.filter(ts => ts.isBreak).length }} Sesi
        </h3>
      </div>
      <div class="rounded-lg bg-amber-50 p-2 text-amber-700 border border-amber-100">
        <Coffee class="h-5 w-5" />
      </div>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">Nama Sesi / Jam</th>
            <th scope="col" class="px-3 py-3.5">Waktu Mulai</th>
            <th scope="col" class="px-3 py-3.5">Waktu Selesai</th>
            <th scope="col" class="px-3 py-3.5">Status Tipe</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isLoading">
            <td colspan="5" class="py-8 text-center text-slate-400">Memuat data slot waktu...</td>
          </tr>
          <tr v-if="timeSlots.length === 0">
            <td colspan="5" class="py-8 text-center text-slate-400">Tidak ada data slot waktu yang ditemukan.</td>
          </tr>
          <tr v-for="ts in timeSlots" :key="ts.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-semibold text-slate-900">
              <div class="flex items-center gap-3">
                <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 font-mono text-xs">
                  <Clock class="h-4 w-4" />
                </div>
                <div>
                  <p class="font-medium text-slate-900">{{ ts.name }}</p>
                </div>
              </div>
            </td>

            <td class="px-3 py-3.5 font-mono text-slate-700 font-medium">
              {{ ts.startTime }} WIB
            </td>

            <td class="px-3 py-3.5 font-mono text-slate-700 font-medium">
              {{ ts.endTime }} WIB
            </td>

            <td class="px-3 py-3.5">
              <span v-if="ts.isBreak" class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 border border-amber-200">
                <Coffee class="h-3 w-3" /> Istirahat
              </span>
              <span v-else class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200">
                <CheckCircle2 class="h-3 w-3" /> Jam Pelajaran
              </span>
            </td>

            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-1.5">
                <button @click="goToEdit(ts.id)" title="Edit Slot" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                  <Edit3 class="h-4 w-4" />
                </button>
                <button @click="handleDelete(ts)" title="Hapus Slot" class="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer">
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>