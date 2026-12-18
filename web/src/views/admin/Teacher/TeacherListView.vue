<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Edit3, Power, Search, UserPlus, X, ChevronLeft, ChevronRight, Eye } from 'lucide-vue-next'
import type { CreateTeacherRequest, Teacher, UpdateTeacherRequest } from '../../../types/teacher'
import teacherService from '../../../services/teacher.service'
import userService from '../../../services/user.service'
import type { PaginationMeta } from '../../../types/api'
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert'
import { useRoute, useRouter } from 'vue-router'
import type { UserQuery } from '../../../types/user'
import { getErrorMessage } from '../../../utils/errorMessage'

const searchQuery = ref('')
const selectedStatus = ref('')

const route = useRoute()
const router = useRouter()

const teachers = ref<Teacher[]>([])
const isLoading = ref(false)
const updatingStatusId = ref<string | null>(null)
const errorMessage = ref('')

const currentPage = ref(1)
const pageSize = ref(10)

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

const getInitials = (name: string) => {
  return name.split(' ').filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
}

const fetchTeachers = async () => {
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

    const result = await teacherService.getTeachers(params)

    teachers.value = result.data
    pagination.value = result.meta
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const handleUpdateStatus = async (teacher: Teacher) => {
  const newStatus = !teacher.isActive

  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${newStatus ? 'mengaktifkan' : 'menonaktifkan'} ${teacher.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = teacher.id

    await userService.updateStatus(teacher.id, {
      isActive: newStatus
    })

    await fetchTeachers()
    await alertSuccess(`Status ${teacher.name} berhasil diubah menjadi ${teacher.isActive === false ? "Aktif" : "Non Aktif"}`)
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

  await fetchTeachers()
}

const handleLimitChange = async () => {
  currentPage.value = 1

  await router.replace({
    query: {
      ...route.query,
      page: '1'
    }
  })

  await fetchTeachers()
}

const goToCreate = () => {
  router.push({
    name: 'admin-teacher-create',
    query: {
      returnTo: route.fullPath
    }
  })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-teacher-edit',
    params: { id },
    query: {
      returnTo: route.fullPath
    }
  })
}

const goToDetail = (id: string) => {
  router.push({
    name: 'admin-teacher-detail',
    params: { id },
    query: {
      returnTo: route.fullPath
    }
  })
}

watch(searchQuery, (_, __, onCleanup) => {
    const timeout = setTimeout(() => {
        currentPage.value = 1
        fetchTeachers()
    }, 500)

    onCleanup(() => clearTimeout(timeout))
})

watch(selectedStatus, () => {
    currentPage.value = 1
    fetchTeachers()
})

onMounted(() => {
  const page = Number(route.query.page)

  currentPage.value = Number.isInteger(page) && page > 0 ? page : 1

  fetchTeachers()
})
</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-xl font-semibold tracking-tight text-slate-900">
        Data Guru
      </h1>
      <p class="mt-1 text-sm text-slate-500">
        Kelola data guru dan informasi akun pengguna.
      </p>
    </div>

    <div class="flex items-center gap-2.5">
      <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <UserPlus class="h-4 w-4" />
        Tambah Data Guru
      </button>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
    <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:w-80">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
          <Search class="h-4 w-4" />
        </span>
        <input v-model="searchQuery" type="text" placeholder="Cari NIP, nama guru, atau email..." class="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"/>
      </div>

      <div class="flex items-center gap-2.5">
        <select v-model="selectedStatus" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer">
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
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">Guru & NIP</th>
            <th scope="col" class="px-3 py-3.5">No. Telp</th>
            <th scope="col" class="px-3 py-3.5">Email</th>
            <th scope="col" class="px-3 py-3.5">Status</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isLoading">
            <td colspan="6" class="py-10 text-center text-slate-400">
              Memuat data guru...
            </td>
          </tr>

          <tr v-else-if="errorMessage">
            <td colspan="6" class="py-10 text-center text-red-500">
              {{ errorMessage }}
              <button @click="fetchTeachers" class="ml-2 font-medium underline cursor-pointer">
                Coba lagi
              </button>
            </td>
          </tr>

          <tr v-else-if="teachers.length === 0">
            <td colspan="6" class="py-10 text-center text-slate-400">
              Data guru tidak ditemukan.
            </td>
          </tr>

          <tr v-for="teacher in teachers" :key="teacher.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 pl-5 pr-3">
              <div class="flex items-center gap-3">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                  {{ getInitials(teacher.name) }}
                </div>
                <div>
                  <p class="font-medium text-slate-900">
                    {{ teacher.name }}
                    <span v-if="teacher.teacher?.academicDegree">
                      , {{ teacher.teacher.academicDegree }}
                    </span>
                  </p>
                  <p class="mt-0.5 text-[11px] text-slate-400 ">
                    NIP: {{ teacher.username }}
                  </p>
                </div>
              </div>
            </td>

            <td class="px-3 py-3.5 text-slate-800">
              {{ teacher.teacher.phone || '-' }}
            </td>

            <td class="px-3 py-3.5 text-slate-800">
              {{ teacher.email || '-' }}
            </td>

            <td class="px-3 py-3.5">
              <span v-if="teacher.isActive" class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200/60">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                Aktif
              </span>

              <span v-else class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                <span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
                Nonaktif
              </span>
            </td>

            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-1.5">
                <button @click="goToDetail(teacher.id)" title="Detail & Kelola Guru" class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                  <Eye class="h-3.5 w-3.5 text-slate-400" /> Detail
                </button>

                <button @click="goToEdit(teacher.id)" title="Edit data guru" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
                  <Edit3 class="h-4 w-4" />
                </button>

                <button @click="handleUpdateStatus(teacher)" :disabled="updatingStatusId === teacher.id" :title="teacher.isActive ? 'Nonaktifkan' : 'Aktifkan'" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50">
                  <Power class="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
      <p>
        Menampilkan
        <span class="font-medium text-slate-800">{{ startItem }}-{{ endItem }}</span>
        dari
        <span class="font-medium text-slate-800">{{ pagination.total }}</span>
        guru
      </p>

      <div class="flex items-center gap-1.5">
        <button @click="changePage(currentPage - 1)" :disabled="currentPage <= 1 || isLoading" class="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
          <ChevronLeft class="h-3.5 w-3.5" />
          Sebelumnya
        </button>

        <span class="px-2 font-medium text-slate-700">
          {{ pagination.page }} / {{ pagination.totalPages || 1 }}
        </span>

        <button @click="changePage(currentPage + 1)" :disabled="currentPage >= pagination.totalPages || isLoading" class="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
          Selanjutnya
          <ChevronRight class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </section>
</template>
