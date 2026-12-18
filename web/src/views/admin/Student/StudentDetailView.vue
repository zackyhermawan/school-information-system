<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Pencil, KeyRound, UserRound } from 'lucide-vue-next';
import userService from '../../../services/user.service';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import { getErrorMessage } from '../../../utils/errorMessage';
import { formatRole } from '../../../utils/formatRole';
import { formatDate } from '../../../utils/formatDate';
import type { UserById } from '../../../types/user';
import studentService from '../../../services/student.service';
import { getInitials } from '../../../utils/getInitial';
import type { ParentStudent } from '../../../types/parent';
import { formatRelationship } from '../../../utils/formatRelationship';

const route = useRoute();
const router = useRouter()

const student = ref<UserById | null>(null);
const parentsByStudent = ref<ParentStudent[]>([])
const isLoadingStudent = ref(false);
const isLoadingParentsByStudent = ref(false)
const isResettingPassword = ref(false);
const isLoading = computed(() => {
    return(
        isLoadingStudent.value || isLoadingParentsByStudent.value
    )
})

const fetchStudent = async () => {
    try {
        isLoadingStudent.value = true;

        const id = route.params.id as string;

        student.value = await userService.getUserById(id);

        await fetchParentsByStudent()
    } catch (error) {
        console.error('Gagal mengambil detail siswa:', error);
        alert('Gagal mengambil Data siswa.');
    } finally {
        isLoadingStudent.value = false;
    }
};

const fetchParentsByStudent = async () => {
  try {
      isLoadingParentsByStudent.value = true;
      const id = route.params.id as string;

      const response = await studentService.getParentsByStudent(id);

      parentsByStudent.value = response.data;
  } catch (error) {
      console.error('Gagal mengambil data siswa terhubung:', error);
      alertError(getErrorMessage(error));
  } finally {
      isLoadingParentsByStudent.value = false;
  }
};

const handleResetPassword = async () => {
    if (!student.value) return;

    const confirmed = await alertConfirm(`Apakah Anda yakin ingin mereset password ${student.value.name}? Password sementara akan dikirim ke email siswa.`);

    if (!confirmed.isConfirmed) return;

    try {
        isResettingPassword.value = true;

        await userService.resetUserPassword(student.value.id);

        alertSuccess('Password berhasil direset dan dikirim ke email siswa.');
    } catch (error) {
        alertError(getErrorMessage(error));
    } finally {
        isResettingPassword.value = false;
    }
};

const goBack = () => {
    const returnTo = route.query.returnTo

    if (typeof returnTo === 'string' && returnTo.startsWith('/')) {
        router.push(returnTo)
        return
    }

    router.push({ name: 'admin-students' })
}

const goToEdit = (id: string) => {
    router.push({
        name: 'admin-student-edit',
        params: {
            id
        },
        query: {
            returnTo: route.fullPath
        }
    })
}

onMounted(fetchStudent);
</script>

<template>
    <div class="space-y-6">
        <button type="button" @click="goBack" class="inline-flex items-center gap-2 text-sm text-gray-600 transition hover:text-gray-900 cursor-pointer">
            <ArrowLeft class="h-4 w-4" />
            Kembali
        </button>

        <div v-if="isLoading" class="py-16 text-center text-sm text-gray-500">
            Memuat Data siswa...
        </div>

        <div v-else-if="student" class="space-y-6">
            <section class="rounded-xl border border-gray-200 bg-white p-6">
                <div class="flex items-center gap-4">
                    <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
                        {{ getInitials(student.name) }}
                    </div>

                    <div class="min-w-0">
                        <h1 class="text-xl font-semibold text-gray-900">
                            {{ student.name }}
                        </h1>

                        <p class="mt-1 text-sm text-gray-500">
                            NISN: {{ student.username }}
                        </p>
                    </div>
                </div>
            </section>

            <section class="rounded-xl border border-gray-200 bg-white p-6">
                <h2 class="text-base font-semibold text-gray-900">
                    Informasi Akun
                </h2>

                <div class="mt-5 space-y-4">
                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Role</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm font-medium text-gray-800">
                            {{ formatRole(student.role) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Status Akun</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <div>
                            <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="student.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                                {{ student.isActive ? 'Aktif' : 'Nonaktif' }}
                            </span>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Status Password</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ student.mustChangePassword ? 'Wajib mengganti password' : 'Sudah mengganti password' }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Dibuat Pada</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(student.createdAt) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Terakhir Diperbarui</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(student.updatedAt) }}
                        </span>
                    </div>
                </div>
            </section>

            <section class="flex flex-wrap gap-3">
                <button @click="goToEdit(student.id)" type="button" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 cursor-pointer">
                    <Pencil class="h-4 w-4" />
                    Edit Profil
                </button>

                <button type="button" class="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer" :disabled="isResettingPassword" @click="handleResetPassword">
                    <KeyRound class="h-4 w-4" />
                    {{ isResettingPassword ? 'Mereset Password...' : 'Reset Password' }}
                </button>
            </section>

            <section class="rounded-xl border border-gray-200 bg-white p-6">
                <h2 class="text-base font-semibold text-gray-900">
                    Informasi Pribadi
                </h2>

                <div class="mt-5 divide-y divide-gray-100">
                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Nama Lengkap</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">{{ student.name }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">NISN / Username</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">{{ student.username }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Email</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="break-all text-sm text-gray-800">{{ student.email || '-' }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Tanggal Lahir</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(student.student?.birthDate ?? null) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Alamat</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ student.student?.address || '-' }}
                        </span>
                    </div>
                </div>
            </section>

            <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    Orang Tua / Wali
                  </h3>
                </div>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th class="py-3.5 pl-5 pr-3">Nama Orang Tua</th>
                      <th class="px-3 py-3.5">No. Telp</th>
                      <th class="px-3 py-3.5">Email</th>
                      <th class="px-3 py-3.5">Hubungan Keluarga</th>
                      <th class="px-3 py-3.5 text-center">Wali Utama</th>
                    </tr>
                  </thead>
                  
                  <tbody class="divide-y divide-slate-100 text-slate-700">
                      <tr v-if="isLoading">
                          <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                              Memuat data orang tua...
                          </td>
                      </tr>

                      <tr v-else-if="parentsByStudent.length === 0">
                          <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                              Belum ada orang tua yang terhubung.
                          </td>
                      </tr>

                      <tr v-for="guardian in parentsByStudent" :key="guardian.id" class="hover:bg-slate-50/80 transition-colors">
                          <td class="py-3.5 pl-5 pr-3">
                              <div class="flex items-center gap-3">
                                  <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                                      {{ getInitials(guardian.parent.user.name) }}
                                  </div>
                                  <p class="font-medium text-slate-900">
                                      {{ guardian.parent.user.name }}
                                  </p>
                              </div>
                          </td>

                          <td class="px-3 py-3.5  text-slate-600">
                              {{ guardian.parent.user.username }}
                          </td>
                          
                          <td class="px-3 py-3.5 text-slate-600">
                              {{ guardian.parent.user.email ?? "-"}}
                          </td>
                          

                          <td class="px-3 py-3.5">
                              <span class="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                                  {{ formatRelationship(guardian.relationship) }}
                              </span>
                          </td>

                          <td class="px-3 py-3.5 text-center">
                              <span v-if="guardian.isPrimary" class="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                                  <CheckCircle2 class="h-3 w-3" />
                                  Ya
                              </span>
                              <span v-else class="text-[11px] text-slate-400">
                                  Tidak
                              </span>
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