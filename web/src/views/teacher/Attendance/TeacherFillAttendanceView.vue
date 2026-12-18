<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Calendar, Clock, BookOpen, Check, X } from 'lucide-vue-next'
import type { AttendanceSession, AttendanceSessionDetail, AttendanceStatus, CreateAttendanceInput } from '../../../types/attendance'
import studentEnrollmentService from '../../../services/student-enrollment.service'
import type { StudentEnrollment } from '../../../types/student-enrollment'
import attendanceService from '../../../services/attendance.service'
import { alertError, alertSuccess } from '../../../utils/alert'
import { formatDate } from '../../../utils/formatDate'
import teachingAssignmentService from '../../../services/teaching-assignment.service'
import type { TeachingAssignment } from '../../../types/teaching-assignment'

const route = useRoute()
const router = useRouter()

const studentList = ref<StudentEnrollment[]>([])
const meta = ref<TeachingAssignment | null>(null)
const isLoading = ref(false)
const teachingAssignmentId = computed(() => String(route.query.teachingAssignmentId))
const selectedClassGroup = computed(() => String(route.query.classGroupId))

interface AttendanceFormStudent {
  studentEnrollmentId: string
  name: string
  nisn: string
  status: AttendanceStatus
}

const students = ref<AttendanceFormStudent[]>([])
const isSaving = ref(false)

const fetchStudentList = async () => {
  if (!teachingAssignmentId.value) {
    alertError('Jadwal mengajar tidak ditemukan')
    return
  }

  if (!selectedClassGroup.value) return
  isLoading.value = true

  try {
    const result = await studentEnrollmentService.getStudentEnrollmentByClass(selectedClassGroup.value)
    studentList.value = result.data

    students.value = result.data.map((enrollment) => ({
      studentEnrollmentId: enrollment.id,
      name: enrollment.student.user.name,
      nisn: enrollment.student.user.username,
      status: 'ALPHA'
    }))
  } catch (error) {
    console.log(error)
  } finally {
    isLoading.value = false
  }
}

const sessionMeta = computed(() => ({
  subjectName: String(route.query.subjectName || '-'),
  classGroupName: String(route.query.classGroupName || '-'),
  roomName: String(route.query.roomName || '-'),
  date: String(route.query.date)
}))

const statusOptions = [
  { value: 'ALPHA', label: 'Alpha' },
  { value: 'PRESENT', label: 'Hadir' },
  { value: 'LATE', label: 'Terlambat' },
  { value: 'SICK', label: 'Sakit' },
  { value: 'PERMITTED', label: 'Izin' }
]

const goBack = () => {
  router.push({
    name: 'teacher-attendances'
  })
}

const handleSave = async () => {

  if (students.value.length === 0) {
    alert('Belum ada data siswa')
    return
  }

  const payload: CreateAttendanceInput = {
    teachingAssignmentId: teachingAssignmentId.value,
    records: students.value.map((student) => ({
      studentEnrollmentId: student.studentEnrollmentId,
      status: student.status,
    })),
  };

  isSaving.value = true

  try {
    await attendanceService.createAttendance(payload)

    alertSuccess('Presensi berhasil disimpan!')
    router.push({ name: 'teacher-attendances' })
  } catch (error) {
    console.error(error)
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  fetchStudentList()
})
</script>

<template>
    <section class="space-y-4">
      <button @click="goBack" type="button" class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
        <ArrowLeft class="h-4 w-4" />
        Kembali
      </button>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <h1 class="text-lg font-bold tracking-tight text-slate-900">
              {{ sessionMeta?.subjectName }} — {{ sessionMeta?.classGroupName }}
            </h1>
            <span class="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {{ sessionMeta?.roomName }}
            </span>
          </div>
          <p class="mt-1.5 text-xs text-slate-500 flex flex-wrap items-center gap-3">
            <span class="inline-flex items-center gap-1">
              <Calendar class="h-3.5 w-3.5 text-slate-400" />
              {{ formatDate(sessionMeta?.date) }}
            </span>
            <span>·</span>
            <span class="inline-flex items-center gap-1">
              <BookOpen class="h-3.5 w-3.5 text-slate-400" />
              {{ students.length }} Siswa
            </span>
          </p>
        </div>
      </div>
    </section>

    <section class="mt-5 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
            <tr>
              <th scope="col" class="py-3.5 pl-5 pr-3 w-12">No</th>
              <th scope="col" class="px-3 py-3.5">Nama Siswa</th>
              <th scope="col" class="px-3 py-3.5">NISN</th>
              <th scope="col" class="py-3.5 pl-3 pr-5 w-48">Status Kehadiran</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-for="(std, index) in students" :key="std.studentEnrollmentId" class="hover:bg-slate-50/80 transition-colors">
              <td class="py-3.5 pl-5 pr-3 font-mono text-slate-400">{{ index + 1 }}</td>
              <td class="px-3 py-3.5 font-medium text-slate-900">{{ std.name }}</td>
              <td class="px-3 py-3.5 font-mono text-slate-500">{{ std.nisn }}</td>
              <td class="py-3.5 pl-3 pr-5">
                <select v-model="std.status" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-slate-400 focus:outline-none cursor-pointer">
                  <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
        <button @click="goBack" type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer">
          <X class="h-3.5 w-3.5" />
          Batal
        </button>

        <button @click="handleSave" type="button" class="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors cursor-pointer">
          <Check class="h-3.5 w-3.5" />
          {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </div>
    </section>
</template>