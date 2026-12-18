<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { 
  DoorOpen, 
  Plus, 
  Search, 
  X, 
  Edit3, 
  Trash2, 
  Building, 
  CheckCircle2, 
  AlertCircle,
  Layers,
  Power
} from 'lucide-vue-next'
import type { Room, RoomQuery, RoomType } from '../../../types/room'
import roomService from '../../../services/room.service'
import { getErrorMessage } from '../../../utils/errorMessage'
import { useRouter } from 'vue-router'
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert'

const router = useRouter()

const rooms = ref<Room[]>([])
const searchQuery = ref('')
const selectedType = ref('' as RoomType)
const selectedStatus = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const updatingStatusId = ref<string | null>(null)

const fetchRooms = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ""

    const params: RoomQuery = {}

    if (searchQuery.value.trim() !== '') {
      params.search = searchQuery.value.trim()
    }

    if (selectedType.value.trim() !== '') {
      params.type = selectedType.value
    }

    if (selectedStatus.value !== '') {
      params.isActive = selectedStatus.value === 'true'
    }

    const result = await roomService.getRooms(params)
    rooms.value = result.data

  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const handleUpdateStatus = async (room: Room) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${room.isActive ? "Menonaktifkan" : "Mengaktifkan"} riangan ${room.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = room.id

    await roomService.updateStatusRoom(room.id)

    await fetchRooms()
    await alertSuccess(`Status ruangan ${room.name} berhasil diubah menjadi ${room.isActive === false ? "Aktif" : "Non Aktif"}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    updatingStatusId.value = null
  }
}

const goToCreate = () => {
  router.push({
    name: 'admin-room-create'
  })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-room-edit',
    params: { id }
  })
}

watch(searchQuery, (_, __, onCleanup) => {
    const timeout = setTimeout(() => {
        fetchRooms();
    }, 500);

    onCleanup(() => clearTimeout(timeout));
});

watch([selectedStatus, selectedType], () => {
    fetchRooms()
})

onMounted(fetchRooms)

</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Manajemen Ruangan Sekolah
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Kelola inventaris ruangan, kapasitas maksimal, dan status penggunaan untuk kegiatan belajar.
      </p>
    </div>

    <div class="flex items-center gap-2.5">
      <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <Plus class="h-4 w-4" />
        Tambah Ruangan Baru
      </button>
    </div>
  </section>

  <section class="grid grid-cols-1 gap-4 sm:grid-cols-3">
    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Total Ruangan</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1"> Ruangan</h3>
      </div>
      <div class="rounded-lg bg-slate-100 p-2 text-slate-600">
        <DoorOpen class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Ruangan Aktif</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">
           Ruangan
        </h3>
      </div>
      <div class="rounded-lg bg-amber-50 p-2 text-amber-600 border border-amber-100">
        <Layers class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Ruangan Non Aktif</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">
          Ruangan
        </h3>
      </div>
      <div class="rounded-lg bg-emerald-50 p-2 text-emerald-600 border border-emerald-100">
        <CheckCircle2 class="h-5 w-5" />
      </div>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
    <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:w-80">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
          <Search class="h-4 w-4" />
        </span>
        <input v-model="searchQuery" type="text" placeholder="Cari nama atau kode ruangan..." class="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"/>
      </div>

      <div class="flex items-center gap-2.5">
        <select v-model="selectedStatus" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer">
          <option value="">Semua Status</option>
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
        </select>

        <select v-model="selectedType" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
          <option value="">Semua Kelas</option>
          <option value="CLASSROOM">Kelas</option>
          <option value="LABORATORY">Laboratorium</option>
          <option value="WORKSHOP">Bengkel</option>
          <option value="LIBRARY">Perpustakaan</option>
          <option value="OTHER">Lainnya</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">Kode & Nama Ruangan</th>
            <th scope="col" class="px-3 py-3.5">Tipe Ruangan</th>
            <th scope="col" class="px-3 py-3.5 text-center">Kapasitas</th>
            <th scope="col" class="px-3 py-3.5">Status</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isLoading">
            <td colspan="5" class="py-8 text-center text-slate-400">Memuat data ruangan...</td>
          </tr>
          <tr v-if="rooms.length === 0">
            <td colspan="5" class="py-8 text-center text-slate-400">Tidak ada data ruangan yang ditemukan.</td>
          </tr>
          <tr v-for="room in rooms" :key="room.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-semibold text-slate-900">
              <div class="flex items-center gap-3">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 font-mono text-xs">
                  <DoorOpen class="h-4 w-4" />
                </div>
                <div>
                  <p class="font-medium text-slate-900">{{ room.name }}</p>
                  <p class="text-[11px] text-slate-400 font-mono">Kode: {{ room.code }}</p>
                </div>
              </div>
            </td>

            <td class="px-3 py-3.5">
              <span class="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                {{ room.type }}
              </span>
            </td>

            <td v-if="room.capacity" class="px-3 py-3.5 text-center font-semibold text-slate-800">
              {{ room.capacity }} Kursi
            </td>

            <td v-else class="px-3 py-3.5 text-center font-semibold text-pink-300">
              <span class="italic">Belum diatur</span>
            </td>

            <td class="px-3 py-3.5">
              <span v-if="room.isActive" class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span> 
                {{ room.isActive ? "Aktif" : "Tidak Aktif" }}
              </span>
              <span v-else class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 border border-amber-200">
                <span class="h-1.5 w-1.5 rounded-full bg-amber-600"></span> 
                {{ room.isActive ? "Aktif" : "Tidak Aktif" }}
              </span>
            </td>

            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-1.5">
                <button @click="goToEdit(room.id)" title="Edit Ruangan" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                  <Edit3 class="h-4 w-4" />
                </button>
                <button @click="handleUpdateStatus(room)" :disabled="updatingStatusId === room.id" :title="room.isActive ? 'Nonaktifkan' : 'Aktifkan'" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50">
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