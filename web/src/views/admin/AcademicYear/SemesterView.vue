<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Pencil, KeyRound, UserRound, CheckCircle2, Link, X, Trash2, Power, Plus, CalendarDays, CalendarRange } from 'lucide-vue-next';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import { getErrorMessage } from '../../../utils/errorMessage';4
import type { CreateSemesterRequest, Semester, SemesterType, UpdateSemesterRequest } from '../../../types/semester';
import semesterService from '../../../services/semester.service';
import { formatDate } from '../../../utils/formatDate';
import academicYearService from '../../../services/academic-year.service';
import type { AcademicYear } from '../../../types/academic-year';

const route = useRoute();
const router = useRouter();

const semesters = ref<Semester[]>([]);
const academicYear = ref<AcademicYear | null>(null)
const isLoading = ref(false);
const updatingStatusId = ref<string | null>(null)
const academicYearId = computed(() => route.params.id as string);

const fetchSemesters = async () => {
  try {
      isLoading.value = true;

      const response = await semesterService.getSemesters(academicYearId.value);

      semesters.value = response.data;
  } catch (error) {
      console.error('Gagal mengambil data semester:', error);
      alertError(getErrorMessage(error));
  } finally {
      isLoading.value = false;
  }
};

const fetchAcademicYear = async () => {
  try {
      isLoading.value = true;

      const response = await academicYearService.getAcademicYearById(academicYearId.value);

      academicYear.value = response.data;
  } catch (error) {
      console.error('Gagal mengambil data tahun ajaran:', error);
      alertError(getErrorMessage(error));
  } finally {
      isLoading.value = false;
  }
};

const handleUpdateStatus = async (semester: Semester) => {

  const confirmation = await alertConfirm(`Apakah Anda yakin ingin ${semester.isActive ? 'mengaktifkan' : 'menonaktifkan'} ${semester.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    updatingStatusId.value = semester.id

    await semesterService.activateSemester(semester.id)

    await fetchSemesters()
    await alertSuccess(`Status ${semester.name} berhasil diubah menjadi ${semester.isActive === false ? "Aktif" : "Non Aktif"}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    updatingStatusId.value = null
  }
}

const goToCreate = () => {
    router.push({
        name: 'admin-semester-create',
        query: {
            academicYearId: academicYearId.value
        }
    })
}

const goToEdit = (semesterId: string) => {
    router.push({
        name: 'admin-semester-edit',
        params: {
            id: semesterId
        },
        query: {
            academicYearId: academicYearId.value
        }
    })
}

onMounted(() => {
  fetchSemesters(),
  fetchAcademicYear()
});
</script>

<template>
    <div class="space-y-6">
        <button type="button" class="inline-flex items-center gap-2 text-sm text-gray-600 transition hover:text-gray-900 cursor-pointer" @click="$router.back()">
            <ArrowLeft class="h-4 w-4" />
            Kembali
        </button>

        <section class="space-y-4">
            <div v-if="academicYear" class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div>
                    <div class="flex items-center gap-3">
                        <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <CalendarRange class="h-5 w-5" />
                        </div>

                        <div>
                            <p class="text-xs font-medium text-slate-500">
                                Tahun Ajaran yang dikelola
                            </p>
                            <h1 class="text-xl font-bold tracking-tight text-slate-900">
                                {{ academicYear.name }}
                            </h1>
                        </div>
                    </div>

                    <p class="mt-3 text-xs text-slate-500 flex items-center gap-2">
                        <CalendarDays class="h-3.5 w-3.5 text-slate-400" />
                        {{ formatDate(academicYear.startDate) }} - {{ formatDate(academicYear.endDate) }}
                    </p>
                </div>

                <div>
                    <span :class="academicYear.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'" class="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold">
                        {{ academicYear.isActive ? 'Aktif' : 'Tidak Aktif' }}
                    </span>
                </div>
            </div>
        </section>

        <div v-if="isLoading" class="py-16 text-center text-sm text-gray-500">
            Memuat Data Semester...
        </div>

        <div v-else-if="semesters" class="space-y-6">
            <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    Semester
                  </h3>
                </div>

                <button @click="goToCreate" class="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
                    <Plus class="h-4 w-4" />
                    Tambah Semester
                </button>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th class="py-3.5 pl-5 pr-3">Semester</th>
                      <th class="px-3 py-3.5">Tipe Semester</th>
                      <th class="px-3 py-3.5">Tanggal Mulai</th>
                      <th class="px-3 py-3.5">Tanggal Selesai</th>
                      <th class="px-3 py-3.5">Status</th>
                      <th class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  
                  <tbody class="divide-y divide-slate-100 text-slate-700">
                      <tr v-if="isLoading">
                          <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                              Memuat data semester...
                          </td>
                      </tr>

                      <tr v-else-if="semesters.length === 0">
                          <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                              Belum ada semester.
                          </td>
                      </tr>

                      <tr v-for="semester in semesters" :key="semester.id" class="hover:bg-slate-50/80 transition-colors">
                          <td class="px-3 py-3.5 text-slate-600">
                              {{ semester.name }}
                          </td>
                          
                          <td class="px-3 py-3.5 text-slate-600">
                              {{ semester.type === "ODD" ? "Ganjil" : "Genap" }}
                          </td>

                          <td class="px-3 py-3.5 text-slate-600">
                              {{ formatDate(semester.startDate) }}
                          </td>

                          <td class="px-3 py-3.5 text-slate-600">
                              {{ formatDate(semester.endDate) }}
                          </td>
                          
                          <td class="px-3 py-3.5">
                            <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="semester.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                                {{ semester.isActive ? 'Aktif' : 'Nonaktif' }}
                            </span>
                          </td>

                          <td class="py-3.5 pl-3 pr-5 text-right">
                              <div class="flex items-center justify-end gap-1.5">
                                    <button @click="goToEdit(semester.id)" title="Edit Relasi" class="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                                        <Pencil class="h-4 w-4" />
                                    </button>

                                    <button @click="handleUpdateStatus(semester)" :disabled="updatingStatusId === semester.id" title="Aktifkan" class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50 cursor-pointer" :class="semester.isActive ? 'hidden' : ''">
                                        <Power class="h-4 w-4" />
                                    </button>
                              </div>
                          </td>
                      </tr>
                  </tbody>
                </table>
              </div>
            </section>
        </div>

        <div v-else class="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <UserRound class="mx-auto h-10 w-10 text-gray-400" />
            <p class="mt-3 text-sm text-gray-500">
                Data tidak ditemukan.
            </p>
        </div>
    </div>
</template>