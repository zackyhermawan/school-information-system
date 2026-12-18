<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search, Edit3, Trash2, UserCheck, BookOpen, Eye } from 'lucide-vue-next'
import type { ClassGroup, ClassGroupQuery } from '../../../types/class-group'
import type { AcademicQuery, AcademicYear } from '../../../types/academic-year'
import classGroupService from '../../../services/class-group.service'
import { getErrorMessage } from '../../../utils/errorMessage'
import academicYearService from '../../../services/academic-year.service'
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert'

const router = useRouter()

const classGroups = ref<ClassGroup[]>([])
const academicYears = ref<AcademicYear[]>([])
const isLoading = ref(false)
const errorMessage = ref('')
const selectedAcademicYearId = ref('')
const searchQuery = ref('')
const selectedGradeLevel = ref('')
const deletingId = ref<string | null>(null)

const fetchClassGroups = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const params: ClassGroupQuery = {}

    if (searchQuery.value.trim() !== '') {
      params.search = searchQuery.value.trim()
    }

    if (selectedAcademicYearId.value !== '') {
      params.academicYearId = selectedAcademicYearId.value
    }

    if (selectedGradeLevel.value !== '' && selectedGradeLevel.value !== undefined) {
      params.gradeLevel = Number(selectedGradeLevel.value)
    }

    const result = await classGroupService.getClassGroups(params)
    classGroups.value = result.data
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const fetchAcademicYears = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const params: AcademicQuery = {}
    const result = await academicYearService.getAcademicYears(params)
    academicYears.value = result.data

    const activeAcademicYear = academicYears.value.find((ay) => ay.isActive === true)
    if (activeAcademicYear) {
      selectedAcademicYearId.value = activeAcademicYear.id
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const goToCreate = () => {
  router.push({ name: 'admin-class-group-create' })
}

const goToEdit = (id: string) => {
  router.push({
    name: 'admin-class-group-edit',
    params: { id },
  })
}

const goToDetail = (id: string) => {
  router.push({
    name: 'admin-class-group-detail',
    params: { id },
  })
}

const handleDelete = async (classGroup: ClassGroup) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin menghapus data ${classGroup.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    deletingId.value = classGroup.id
    await classGroupService.deleteClassGroup(classGroup.id)
    await fetchClassGroups()
    await alertSuccess('Data berhasil dihapus')
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    deletingId.value = null
  }
}

watch(searchQuery, (_, __, onCleanup) => {
  const timeout = setTimeout(() => {
    fetchClassGroups()
  }, 500)

  onCleanup(() => clearTimeout(timeout))
})

watch([selectedAcademicYearId, selectedGradeLevel], () => {
  fetchClassGroups()
})

onMounted(() => {
  fetchClassGroups()
  fetchAcademicYears()
})
</script>

<template>
  <section class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <div class="flex items-center gap-3 flex-wrap">
        <h1 class="text-xl font-semibold tracking-tight text-slate-900">
          Kelas & Rombongan Belajar
        </h1>
      </div>
      <p class="mt-1 text-sm text-slate-500">
        Kelola alokasi rombel, pembagian wali kelas, dan pemetaan ruangan belajar.
      </p>
    </div>

    <div class="flex items-center gap-2.5">
      <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <Plus class="h-4 w-4" />
        Tambah Kelas / Rombel
      </button>
    </div>
  </section>

  <section class="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Total Rombel</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">36 Rombongan</h3>
      </div>
      <div class="rounded-lg bg-slate-100 p-2 text-slate-600">
        <BookOpen class="h-5 w-5" />
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
      <div>
        <p class="text-xs text-slate-500">Guru Jadi Wali Kelas</p>
        <h3 class="text-lg font-semibold text-slate-900 mt-1">36 Guru</h3>
      </div>
      <div class="rounded-lg bg-slate-100 p-2 text-slate-600">
        <UserCheck class="h-5 w-5" />
      </div>
    </div>
  </section>

  <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
    <div class="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:w-80">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
          <Search class="h-4 w-4" />
        </span>
        <input v-model="searchQuery" type="text" placeholder="Cari nama kelas atau nama wali kelas..." class="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"/>
      </div>

      <div class="flex items-center gap-2.5">
        <select v-model="selectedAcademicYearId" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer">
          <option v-for="ay in academicYears" :key="ay.id" :value="ay.id">
            T.A {{ ay.name }} {{ ay.isActive ? '(Aktif)' : '' }}
          </option>
        </select>

        <select v-model="selectedGradeLevel" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer">
          <option value="">Semua Tingkat</option>
          <option value="10">Tingkat X (Sepuluh)</option>
          <option value="11">Tingkat XI (Sebelas)</option>
          <option value="12">Tingkat XII (Dua Belas)</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">Nama Kelas / Rombel</th>
            <th scope="col" class="px-3 py-3.5">Tingkat</th>
            <th scope="col" class="px-3 py-3.5">Wali Kelas</th>
            <th scope="col" class="px-3 py-3.5 text-center">Keterisian Siswa</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isLoading">
            <td colspan="5" class="px-5 py-10 text-center text-slate-500">
              Memuat data kelas...
            </td>
          </tr>

          <tr v-else-if="classGroups.length === 0">
            <td colspan="5" class="px-5 py-10 text-center text-slate-500">
              Data kelas tidak ditemukan.
            </td>
          </tr>

          <tr v-for="item in classGroups" :key="item.id" class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-semibold text-slate-900">
              <div class="flex items-center gap-2.5">
                <div class="flex p-2 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                  {{ item.name }}
                </div>
              </div>
            </td>

            <td class="px-3 py-3.5">
              <span class="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                {{ item.gradeLevel }}
              </span>
            </td>

            <td class="px-3 py-3.5 font-medium text-slate-900">
              {{ item.homeroomTeacher.user.name }}
            </td>

            <td class="px-3 py-3.5 text-center">
              <div class="inline-flex flex-col items-center">
                <span class="text-xs font-semibold text-slate-800">
                  {{ item._count.enrollments }} /
                  {{ item.capacity === null ? '∞' : item.capacity }}
                </span>
                <div class="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                  <div class="h-full rounded-full transition-all" :class="item.capacity && item._count.enrollments >= item.capacity ? 'bg-amber-500' : 'bg-teal-600' " :style="{width: item.capacity ? `${Math.min((item._count.enrollments / item.capacity) * 100, 100)}%` : '0%'}"></div>
                </div>
              </div>
            </td>

            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-1.5">
                <button @click="goToDetail(item.id)" title="Detail & Kelola Siswa" class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
                  <Eye class="h-3.5 w-3.5 text-slate-400" /> Detail
                </button>

                <button @click="goToEdit(item.id)" title="Edit Kelas" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                  <Edit3 class="h-4 w-4" />
                </button>

                <button @click="handleDelete(item)" :disabled="deletingId === item.id" title="Hapus Rombel" class="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50">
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