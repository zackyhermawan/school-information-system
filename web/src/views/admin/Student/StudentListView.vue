<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { UserPlus, Search, Upload, FileSpreadsheet, X, Eye, Edit3, Power } from 'lucide-vue-next';
import type { CreateStudentRequest, Student } from '../../../types/student';
import type { UserQuery } from '../../../types/user';
import studentService from '../../../services/student.service';
import type { PaginationMeta } from '../../../types/api';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import userService from '../../../services/user.service';
import { getErrorMessage } from '../../../utils/errorMessage';
import { getInitials } from '../../../utils/getInitial';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute()
const router = useRouter()

const searchQuery = ref('');
const selectedStatus = ref('');
const currentPage = ref(1);
const pageSize = ref(10)

const students = ref<Student[]>([]);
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

const fetchStudents = async () => {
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

    const result = await studentService.getStudents(params)

    students.value = result.data
    pagination.value = result.meta
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const handleUpdateStatus = async (student: Student) => {
  const newStatus = !student.isActive

  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${newStatus ? 'mengaktifkan' : 'menonaktifkan'} ${student.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = student.id

    await userService.updateStatus(student.id, {
      isActive: newStatus
    })

    await fetchStudents()
    await alertSuccess(`Status ${student.name} berhasil diubah menjadi ${student.isActive === false ? "Aktif" : "Non Aktif"}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    updatingStatusId.value = null
  }
}

const changePage = async (page: number) => {
  if (page < 1 || page > pagination.value.totalPages) return

  currentPage.value = page

  await router.replace({
    query: {
      ...route.query,
      page: String(page)
    }
  })

  await fetchStudents()
}

const handleLimitChange = async () => {
  currentPage.value = 1

  await router.replace({
    query: {
      ...route.query,
      page: '1'
    }
  })

  await fetchStudents()
}

const goToCreate = () => {
  router.push({
    name: 'admin-student-create',
    query: {
      returnTo: route.fullPath
    }
  })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-student-edit',
    params: { id },
    query: {
      returnTo: route.fullPath
    }
  })
}

const goToDetail = (id: string) => {
  router.push({
    name: 'admin-student-detail',
    params: { id },
    query: {
      returnTo: route.fullPath
    }
  })
}

watch(searchQuery, (_, __, onCleanup) => {
    const timeout = setTimeout(() => {
        currentPage.value = 1;
        fetchStudents();
    }, 500);

    onCleanup(() => clearTimeout(timeout));
});

watch(selectedStatus, () => {
    currentPage.value = 1;
    fetchStudents();
});

onMounted(() => {
  const page = Number(route.query.page)

  currentPage.value = Number.isInteger(page) && page > 0 ? page : 1

  fetchStudents()
})
</script>

<template>
    <div class="space-y-4">
        <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 class="text-xl font-semibold tracking-tight text-slate-900">Data Siswa</h1>
                <p class="mt-1 text-sm text-slate-500">Kelola data induk dan informasi siswa.</p>
            </div>

            <div class="flex items-center gap-2.5">
                <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-slate-800 cursor-pointer">
                    <UserPlus class="h-4 w-4" />
                    Tambah Siswa
                </button>
            </div>
        </section>

        <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div class="relative w-full sm:w-80">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search class="h-4 w-4" />
                    </span>
                    <input v-model="searchQuery" type="text" placeholder="Cari NISN atau nama siswa..." class="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-800 placeholder:text-slate-400 transition-all focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400" />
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
                            <th scope="col" class="py-3.5 pl-5 pr-3">Siswa & NISN</th>
                            <th scope="col" class="px-3 py-3.5">Email</th>
                            <th scope="col" class="px-3 py-3.5">Status</th>
                            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
                        </tr>
                    </thead>

                    <tbody class="divide-y divide-slate-100 text-slate-700">
                        <tr v-if="isLoading">
                            <td colspan="5" class="px-5 py-10 text-center text-slate-500">Memuat data siswa...</td>
                        </tr>

                        <tr v-else-if="students.length === 0">
                            <td colspan="5" class="px-5 py-10 text-center text-slate-500">Data siswa tidak ditemukan.</td>
                        </tr>

                        <tr v-for="student in students" v-else :key="student.id" class="transition-colors hover:bg-slate-50/80">
                            <td class="py-3.5 pl-5 pr-3">
                                <div class="flex items-center gap-3">
                                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                                        {{ getInitials(student.name) }}
                                    </div>
                                    <div>
                                        <p class="font-medium text-slate-900">{{ student.name }}</p>
                                        <p class="mt-0.5 text-[11px] text-slate-400">NISN: {{ student.username }}</p>
                                    </div>
                                </div>
                            </td>

                            <td class="px-3 py-3.5 text-slate-600">
                                {{ student?.email || '-' }}
                            </td>

                            <td class="px-3 py-3.5">
                                <span v-if="student.isActive" class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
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
                                    <button @click="goToDetail(student.id)" title="Detail & Kelola Siswa" class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                                        <Eye class="h-3.5 w-3.5 text-slate-400" /> Detail
                                    </button>
                                    
                                    <button @click="goToEdit(student.id)" title="Edit data siswa" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
                                        <Edit3 class="h-4 w-4" />
                                    </button>

                                    <button @click="handleUpdateStatus(student)" :disabled="updatingStatusId === student.id" :title="student.isActive ? 'Nonaktifkan' : 'Aktifkan'" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50">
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
                    siswa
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
