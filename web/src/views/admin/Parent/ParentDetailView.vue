<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Pencil, KeyRound, UserRound, CheckCircle2, Link, X, Trash2 } from 'lucide-vue-next';
import userService from '../../../services/user.service';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import { getErrorMessage } from '../../../utils/errorMessage';
import { formatRole } from '../../../utils/formatRole';
import { formatDate } from '../../../utils/formatDate';
import type { UserById } from '../../../types/user';
import type { CreateParentRequest, CreateParentStudentRequest, ParentStudent, UpdateParentRequest, UpdateParentStudentRequest } from '../../../types/parent';
import parentStudentService from '../../../services/parent-student.service';
import { formatRelationship } from '../../../utils/formatRelationship';
import { getInitials } from '../../../utils/getInitial';
import type { GuardianRelationship, StudentForDropdown } from '../../../types/student';
import studentService from '../../../services/student.service';

const route = useRoute();
const router = useRouter()

const parent = ref<UserById | null>(null);
const students = ref<StudentForDropdown[]>([])
const studentsByParent = ref<ParentStudent[]>([]);
const isLoading = ref(false);
const isLoadingStudentsParent = ref(false);
const isLoadingStudents = ref(false)
const isSubmitting = ref(false)
const isResettingPassword = ref(false);
const isEditModalOpen = ref(false);
const selectedParent = ref<UserById | null>(null)

const form = ref({
  name: '',
  username: '',
  phone: '',
  address: ''
})

const fetchParent = async () => {
  try {
    isLoading.value = true;
    const id = route.params.id as string;

    parent.value = await userService.getUserById(id);

    await fetchStudentsByParent()
  } catch (error) {
    console.error('Gagal mengambil detail orang tua:', error);
    alert('Gagal mengambil Data orang tua.');
  } finally {
    isLoading.value = false;
  }
};

const fetchStudentsByParent = async () => {
  try {
    isLoadingStudentsParent.value = true

    const parentId = parent.value?.id

    if (!parentId) return

    const response = await parentStudentService.getStudentsByParent(parentId)

    studentsByParent.value = response.data
  } catch (error) {
    console.error('Gagal mengambil data siswa terhubung:', error)
    alertError(getErrorMessage(error))
  } finally {
    isLoadingStudentsParent.value = false
  }
}

const fetchStudents = async () => {
  try {
      isLoadingStudents.value = true;

      const response = await studentService.getStudentForDropdown();

      students.value = response.data;
  } catch (error) {
      console.error('Gagal mengambil data siswa terhubung:', error);
      alertError(getErrorMessage(error));
  } finally {
      isLoadingStudentsParent.value = false;
  }
};

const handleResetPassword = async () => {
    if (!parent.value) return;

    const confirmed = await alertConfirm(`Apakah Anda yakin ingin mereset password ${parent.value.name}? Password sementara akan dikirim ke email siswa.`);

    if (!confirmed.isConfirmed) return;

    try {
        isResettingPassword.value = true;

        await userService.resetUserPassword(parent.value.id);

        alertSuccess('Password berhasil direset dan dikirim ke email siswa.');
    } catch (error) {
        alertError(getErrorMessage(error));
    } finally {
        isResettingPassword.value = false;
    }
};

const resetForm = () => {
  form.value = {
    name: '',
    username: '',
    phone: '',
    address: ''
  }
}

const closeModal = () => {
  isEditModalOpen.value = false
  selectedParent.value = null
  resetForm()
}

const buildPayload = (): CreateParentRequest => {
  const payload: CreateParentRequest = {
    name: form.value.name.trim(),
    username: form.value.username.trim()
  }

  if (form.value.phone) {
    payload.phone = form.value.phone
  }

  if (form.value.address.trim()) {
    payload.address = form.value.address.trim()
  }

  return payload
}

const handleSubmit = async () => {
  try {
    isSubmitting.value = true

    const payload = buildPayload()

    if (selectedParent.value) {
      const updatePayload: UpdateParentRequest = payload

      await parentStudentService.updateParent(selectedParent.value.id, updatePayload)

      alertSuccess('Data siswa berhasil diperbarui')
    }

    closeModal()
    await fetchParent()
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    isSubmitting.value = false
  }
}

const handleDeleteParentStudent = async (parentStudent: ParentStudent) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin menghapus hubungan dengan ${parentStudent.student.user.name}?`)

  if (!confirmation.isConfirmed) return
  try {
    await parentStudentService.deleteParentStudent(parentStudent.id)

    await fetchStudentsByParent()
    alertSuccess(`Berhasil menghapus hubungan dengan ${parentStudent.student.user.name}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  }
}

const goBack = () => {
    const returnTo = route.query.returnTo

    if (typeof returnTo === 'string' && returnTo.startsWith('/')) {
        router.push(returnTo)
        return
    }

    router.push({ name: 'admin-parents' })
}

const goToEdit = (id: string) => {
    router.push({
        name: 'admin-parent-edit',
        params: {
            id
        },
        query: {
            returnTo: route.fullPath
        }
    })
}

const goToCreateStudent = () => {
    router.push({
        name: 'admin-parent-student-create',
        query: {
            parentId: parent.value?.parent.id,
            userId: parent.value?.id
        }
    })
}

const goToEditStudent = (id: string) => {
    router.push({
        name: 'admin-parent-student-edit',
        params: {
            id
        },
        query: {
            parentId: parent.value?.parent.id,
            userId: parent.value?.id
        }
    })
}

onMounted(() => {
  fetchParent()
  fetchStudents()
});
</script>

<template>
    <div class="space-y-6">
        <button type="button" @click="goBack" class="inline-flex items-center gap-2 text-sm text-gray-600 transition hover:text-gray-900 cursor-pointer">
            <ArrowLeft class="h-4 w-4" />
            Kembali
        </button>

        <div v-if="isLoading" class="py-16 text-center text-sm text-gray-500">
            Memuat Data orang tua...
        </div>

        <div v-else-if="parent" class="space-y-6">
            <section class="rounded-xl border border-gray-200 bg-white p-6">
                <div class="flex items-center gap-4">
                    <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
                        {{ getInitials(parent.name) }}
                    </div>

                    <div class="min-w-0">
                        <h1 class="text-xl font-semibold text-gray-900">
                            {{ parent.name }}
                        </h1>

                        <p class="mt-1 text-sm text-gray-500">
                            NISN: {{ parent.username }}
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
                            {{ formatRole(parent.role) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Status Akun</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <div>
                            <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="parent.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                                {{ parent.isActive ? 'Aktif' : 'Nonaktif' }}
                            </span>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Status Password</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ parent.mustChangePassword ? 'Wajib mengganti password' : 'Sudah mengganti password' }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Dibuat Pada</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(parent.createdAt) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Terakhir Diperbarui</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(parent.updatedAt) }}
                        </span>
                    </div>
                </div>
            </section>

            <section class="flex flex-wrap gap-3">
                <button @click="goToEdit(parent.id)" type="button" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 cursor-pointer">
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
                        <span class="text-sm text-gray-800">{{ parent.name }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">No. Telp / Username</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">{{ parent.username }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Email</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="break-all text-sm text-gray-800">{{ parent.email || '-' }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Alamat</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ parent.parent?.address || '-' }}
                        </span>
                    </div>
                </div>
            </section>

            <section class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    Siswa Terhubung
                  </h3>
                </div>

                <button @click="goToCreateStudent" class="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 border border-teal-200/60 hover:bg-teal-100 transition-colors cursor-pointer">
                  <Link class="h-3.5 w-3.5" /> Hubungkan Siswa Lain
                </button>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th class="py-3.5 pl-5 pr-3">Nama Siswa</th>
                      <th class="px-3 py-3.5">NISN</th>
                      <th class="px-3 py-3.5">Email</th>
                      <th class="px-3 py-3.5">Status Siswa</th>
                      <th class="px-3 py-3.5">Hubungan Keluarga</th>
                      <th class="px-3 py-3.5 text-center">Wali Utama</th>
                      <th class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  
                  <tbody class="divide-y divide-slate-100 text-slate-700">
                      <tr v-if="isLoadingStudentsParent">
                          <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                              Memuat data siswa...
                          </td>
                      </tr>

                      <tr v-else-if="studentsByParent.length === 0">
                          <td colspan="5" class="px-5 py-10 text-center text-slate-400">
                              Belum ada siswa yang terhubung.
                          </td>
                      </tr>

                      <tr v-for="relation in studentsByParent" :key="relation.id" class="hover:bg-slate-50/80 transition-colors">
                          <td class="py-3.5 pl-5 pr-3">
                              <div class="flex items-center gap-3">
                                  <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                                      {{ getInitials(relation.student.user.name) }}
                                  </div>
                                  <p class="font-medium text-slate-900">
                                      {{ relation.student.user.name }}
                                  </p>
                              </div>
                          </td>

                          <td class="px-3 py-3.5  text-slate-600">
                              {{ relation.student.user.username }}
                          </td>
                          
                          <td class="px-3 py-3.5 text-slate-600">
                              {{ relation.student.user.email ?? "-" }}
                          </td>
                          
                          <td class="px-3 py-3.5">
                            <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="parent.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                                {{ parent.isActive ? 'Aktif' : 'Nonaktif' }}
                            </span>
                          </td>

                          <td class="px-3 py-3.5">
                              <span class="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                                  {{ formatRelationship(relation.relationship) }}
                              </span>
                          </td>

                          <td class="px-3 py-3.5 text-center">
                              <span v-if="relation.isPrimary" class="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                                  <CheckCircle2 class="h-3 w-3" />
                                  Ya
                              </span>
                              <span v-else class="text-[11px] text-slate-400">
                                  Tidak
                              </span>
                          </td>

                          <td class="py-3.5 pl-3 pr-5 text-right">
                              <div class="flex items-center justify-end gap-1.5">
                                  <button @click="goToEditStudent(relation.id)" title="Edit Relasi" class="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                                      <Pencil class="h-4 w-4" />
                                  </button>
                                  <button @click="handleDeleteParentStudent(relation)" title="Hapus Relasi" class="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer">
                                      <Trash2 class="h-4 w-4" />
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

        <div v-if="isEditModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div class="w-full max-w-xl rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">

                <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <div>
                    <h3 class="text-base font-semibold text-slate-900">
                        {{ selectedParent ? 'Edit Orang Tua / Wali' : 'Tambah Orang Tua / Wali' }}
                    </h3>
                    <p class="text-xs text-slate-500">
                        {{ selectedParent ? 'Perbarui informasi orang tua.' : 'Masukkan informasi orang tua.' }}
                    </p>
                    </div>

                    <button @click="closeModal" class="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
                        <X class="h-5 w-5" />
                    </button>
                </div>

                <div class="p-6 overflow-y-auto flex-1">
                    <form @submit.prevent="handleSubmit" class="space-y-4">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-medium text-slate-700 mb-1">
                                    Nama Lengkap <span class="text-red-500">*</span>
                                </label>
                                <input v-model="form.name" type="text" required placeholder="Contoh: Sultan Zacky" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"/>
                            </div>

                            <div>
                                <label class="block text-xs font-medium text-slate-700 mb-1">
                                    Nomor Telepon <span class="text-red-500">*</span>
                                </label>
                                <input v-model="form.username" type="text" required placeholder="Contoh: 52301..." class="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none "/>
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-medium text-slate-700 mb-1">
                                Alamat
                            </label>
                            <textarea v-model="form.address" rows="3" placeholder="Masukkan alamat lengkap siswa" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none resize-none"></textarea>
                        </div>

                        <div class="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-100">
                            <button type="button" @click="closeModal" class="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer">
                                Batal
                            </button>

                            <button type="submit" :disabled="isSubmitting" class="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                                {{ isSubmitting ? 'Menyimpan...' : selectedParent ? 'Simpan Perubahan' : 'Simpan Data siswa' }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>