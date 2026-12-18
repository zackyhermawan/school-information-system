<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { UserPlus, Search, Eye, Edit3, Power } from 'lucide-vue-next';
import type { UserQuery } from '../../../types/user';
import type { PaginationMeta } from '../../../types/api';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import userService from '../../../services/user.service';
import { getErrorMessage } from '../../../utils/errorMessage';
import { getInitials } from '../../../utils/getInitial';
import { useRoute, useRouter } from 'vue-router';
import type { Parent } from '../../../types/parent';
import parentStudentService from '../../../services/parent-student.service';

const route = useRoute()
const router = useRouter()

const searchQuery = ref('');
const selectedStatus = ref('');
const currentPage = ref(1);
const pageSize = ref(10)

const parents = ref<Parent[]>([]);
const isLoading = ref(false);
const errorMessage = ref('')
const updatingStatusId = ref<string | null>(null)

const pagination = ref<PaginationMeta>({
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0
})
const startItem = computed(() => {
  if (pagination.value.total === 0) return 0

  return (pagination.value.page - 1) * pagination.value.limit + 1
})

const endItem = computed(() => {
  return Math.min(pagination.value.page * pagination.value.limit, pagination.value.total)
})

const fetchParents = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const params: UserQuery = {
      page: currentPage.value,
      limit: pageSize.value
    }

    if (searchQuery.value.trim()) {
      params.search = searchQuery.value.trim()
    }

    if (selectedStatus.value !== '') {
      params.isActive = selectedStatus.value === 'true'
    }

    const result = await parentStudentService.getParents(params)

    parents.value = result.data
    pagination.value = result.meta
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const handleUpdateStatus = async (parent: Parent) => {
  const newStatus = !parent.isActive

  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${newStatus ? 'mengaktifkan' : 'menonaktifkan'} ${parent.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = parent.id

    await userService.updateStatus(parent.id, {
      isActive: newStatus
    })

    await fetchParents()
    await alertSuccess(`Status ${parent.name} berhasil diubah menjadi ${parent.isActive === false ? "Aktif" : "Non Aktif"}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    updatingStatusId.value = null
  }
}

const handleLimitChange = async () => {
  currentPage.value = 1

  await fetchParents()
}

const changePage = async (page: number) => {
  if (page < 1 || page > pagination.value.totalPages) return

  currentPage.value = page

  await fetchParents()
}

const goToCreate = () => {
  router.push({
    name: 'admin-parent-create',
    query: {
      returnTo: route.fullPath
    }
  })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-parent-edit',
    params: { id },
    query: {
      returnTo: route.fullPath
    }
  })
}

const goToDetail = (id: string) => {
  router.push({
    name: 'admin-parent-detail',
    params: { id },
    query: {
      returnTo: route.fullPath
    }
  })
}

watch(searchQuery, (_, __, onCleanup) => {
    const timeout = setTimeout(() => {
        currentPage.value = 1;
        fetchParents();
    }, 500);

    onCleanup(() => clearTimeout(timeout));
});

watch(selectedStatus, () => {
    currentPage.value = 1;
    fetchParents();
});

onMounted(fetchParents);
</script>

<template>
    <div class="space-y-4">
        <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 class="text-xl font-semibold tracking-tight text-slate-900">Data Orang Tua / Wali</h1>
                <p class="mt-1 text-sm text-slate-500">Kelola informasi profil wali murid dan relasi data anak didik di sekolah.</p>
            </div>

            <div class="flex items-center gap-2.5">
                <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-slate-800 cursor-pointer">
                    <UserPlus class="h-4 w-4" />
                    Tambah Orang Tua / Wali
                </button>
            </div>
        </section>

        <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div class="relative w-full sm:w-80">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search class="h-4 w-4" />
                    </span>
                    <input v-model="searchQuery" type="text" placeholder="Cari No. Telp atau nama orang tua..." class="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-800 placeholder:text-slate-400 transition-all focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" />
                </div>

                <div class="flex items-center gap-2.5">
                    <select v-model="selectedStatus" class="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400">
                        <option value="">Semua Status</option>
                        <option value="true">Aktif</option>
                        <option value="false">Nonaktif</option>
                    </select>

                    <select v-model.number="pageSize" @change="handleLimitChange" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none cursor-pointer">
                      <option :value="10">10 Data</option>
                      <option :value="25">25 Data</option>
                      <option :value="50">50 Data</option>
                    </select>
                </div>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                    <thead class="border-b border-slate-100 bg-slate-50 font-medium text-slate-500">
                        <tr>
                            <th scope="col" class="py-3.5 pl-5 pr-3">Orang Tua / Wali</th>
                            <th scope="col" class="px-3 py-3.5">Kontak</th>
                            <th scope="col" class="px-3 py-3.5">Alamat</th>
                            <th scope="col" class="px-3 py-3.5">Status</th>
                            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
                        </tr>
                    </thead>

                    <tbody class="divide-y divide-slate-100 text-slate-700">
                        <tr v-if="isLoading">
                            <td colspan="5" class="px-5 py-10 text-center text-slate-500">Memuat data orang tua...</td>
                        </tr>

                        <tr v-else-if="parents.length === 0">
                            <td colspan="5" class="px-5 py-10 text-center text-slate-500">Data orang tua tidak ditemukan.</td>
                        </tr>

                        <tr v-for="parent in parents" v-else :key="parent.id" class="transition-colors hover:bg-slate-50/80">
                            <td class="py-3.5 pl-5 pr-3">
                                <div class="flex items-center gap-3">
                                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                                        {{ getInitials(parent.name) }}
                                    </div>
                                    <div>
                                      <p class="font-medium text-slate-900">{{ parent.name }}</p>
                                    </div>
                                </div>
                            </td>

                            <td class="px-3 py-3.5 text-slate-800">
                                {{ parent.username || '-' }}
                            </td>

                            <td class="px-3 py-3.5 text-slate-600">
                                {{ parent.parent.address || '-' }}
                            </td>

                            <td class="px-3 py-3.5">
                                <span v-if="parent.isActive" class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                    <span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                                    Aktif
                                </span>
                                <span v-else class="inline-flex items-center gap-1.5 rounded-full border border-slate-200/60 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                    <span class="h-1.5 w-1.5 rounded-full bg-slate-500"></span>
                                    Nonaktif
                                </span>
                            </td>

                            <td class="py-3.5 pl-3 pr-5 text-right">
                                <div class="flex items-center justify-end gap-1.5">
                                    <button @click="goToDetail(parent.id)" title="Detail & Kelola Orang Tua" class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                                        <Eye class="h-3.5 w-3.5 text-slate-400" /> Detail
                                    </button>
                                    
                                    <button @click="goToEdit(parent.id)" title="Edit data orang tua" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
                                        <Edit3 class="h-4 w-4" />
                                    </button>

                                    <button @click="handleUpdateStatus(parent)" :disabled="updatingStatusId === parent.id" :title="parent.isActive ? 'Nonaktifkan' : 'Aktifkan'" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50">
                                        <Power class="h-4 w-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <p>
                    Menampilkan
                    <span class="font-medium text-slate-800">{{ startItem }}-{{ endItem }}</span>
                    dari
                    <span class="font-medium text-slate-800">{{ pagination.total }}</span>
                    orang tua
                </p>

                <div class="flex items-center gap-1.5">
                    <button @click="changePage(currentPage - 1)" :disabled="currentPage <= 1 || isLoading" class="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                        Sebelumnya
                    </button>
                    <span class="px-2 font-medium text-slate-700">
                      {{ pagination.page }} / {{ pagination.totalPages || 1 }}
                    </span>
                    <button @click="changePage(currentPage + 1)" :disabled="currentPage >= pagination.totalPages || isLoading" class="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                        Selanjutnya
                    </button>
                </div>
            </div>
        </section>
    </div>
</template>
