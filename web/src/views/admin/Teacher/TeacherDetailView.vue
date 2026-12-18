<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Pencil, KeyRound, UserRound } from 'lucide-vue-next';
import userService from '../../../services/user.service';
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert';
import { getErrorMessage } from '../../../utils/errorMessage';
import { formatRole } from '../../../utils/formatRole';
import { formatDate } from '../../../utils/formatDate';
import { getInitials } from '../../../utils/getInitial';
import type { UserById } from '../../../types/user';

const route = useRoute();
const router = useRouter()

const teacher = ref<UserById | null>(null);
const isLoading = ref(false);
const isResettingPassword = ref(false);

const fetchTeacher = async () => {
    try {
        isLoading.value = true;

        const id = route.params.id as string;

        teacher.value = await userService.getUserById(id);
    } catch (error) {
        console.error('Gagal mengambil detail guru:', error);
        alert('Gagal mengambil data guru.');
    } finally {
        isLoading.value = false;
    }
};

const handleResetPassword = async () => {
    if (!teacher.value) return;

    const confirmed = await alertConfirm(`Apakah Anda yakin ingin mereset password ${teacher.value.name}? Password sementara akan dikirim ke email guru.`);

    if (!confirmed.isConfirmed) return;

    try {
        isResettingPassword.value = true;

        await userService.resetUserPassword(teacher.value.id);

        alertSuccess('Password berhasil direset dan dikirim ke email guru.');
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

    router.push({ name: 'admin-teachers' })
}

const goToEdit = (id: string) => {
    router.push({
        name: 'admin-teacher-edit',
        params: {
            id
        },
        query: {
            returnTo: route.fullPath
        }
    })
}

onMounted(fetchTeacher);
</script>

<template>
    <div class="space-y-6">
        <button type="button" @click="goBack" class="inline-flex items-center gap-2 text-sm text-gray-600 transition hover:text-gray-900 cursor-pointer">
            <ArrowLeft class="h-4 w-4" />
            Kembali
        </button>

        <div v-if="isLoading" class="py-16 text-center text-sm text-gray-500">
            Memuat data guru...
        </div>

        <div v-else-if="teacher" class="space-y-6">
            <section class="rounded-xl border border-gray-200 bg-white p-6">
                <div class="flex items-center gap-4">
                    <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
                        {{ getInitials(teacher.name) }}
                    </div>

                    <div class="min-w-0">
                        <h1 class="text-xl font-semibold text-gray-900">
                            {{ teacher.name }}
                            <span v-if="teacher.teacher?.academicDegree">
                                , {{ teacher.teacher.academicDegree }}
                            </span>
                        </h1>

                        <p class="mt-1 text-sm text-gray-500">
                            NIP: {{ teacher.username }}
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
                            {{ formatRole(teacher.role) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Status Akun</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <div>
                            <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="teacher.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                                {{ teacher.isActive ? 'Aktif' : 'Nonaktif' }}
                            </span>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Status Password</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ teacher.mustChangePassword ? 'Wajib mengganti password' : 'Sudah mengganti password' }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Dibuat Pada</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(teacher.createdAt) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 gap-1 sm:grid-cols-[150px_12px_1fr] sm:items-center">
                        <span class="text-sm text-gray-500">Terakhir Diperbarui</span>
                        <span class="hidden text-sm text-gray-500 sm:inline">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(teacher.updatedAt) }}
                        </span>
                    </div>
                </div>
            </section>

            <section class="flex flex-wrap gap-3">
                <button @click="goToEdit(teacher.id)" type="button" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 cursor-pointer">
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
                        <span class="text-sm text-gray-800">{{ teacher.name }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">NIP / Username</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">{{ teacher.username }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Email</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="break-all text-sm text-gray-800">{{ teacher.email || '-' }}</span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Tanggal Lahir</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ formatDate(teacher.teacher?.birthDate ?? null) }}
                        </span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Gelar Akademik</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ teacher.teacher?.academicDegree || '-' }}
                        </span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Nomor Telepon</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ teacher.teacher?.phone || '-' }}
                        </span>
                    </div>

                    <div class="grid grid-cols-[130px_12px_1fr] gap-2 py-3 sm:grid-cols-[180px_12px_1fr]">
                        <span class="text-sm text-gray-500">Alamat</span>
                        <span class="text-sm text-gray-500">:</span>
                        <span class="text-sm text-gray-800">
                            {{ teacher.teacher?.address || '-' }}
                        </span>
                    </div>
                </div>
            </section>
        </div>

        <div v-else class="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <UserRound class="mx-auto h-10 w-10 text-gray-400" />
            <p class="mt-3 text-sm text-gray-500">
                Data guru tidak ditemukan.
            </p>
        </div>
    </div>
</template>