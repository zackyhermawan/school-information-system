<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  ArrowLeft, 
  Users, 
  UserPlus, 
  UserCheck, 
  Trash2, 
  ArrowRightLeft, 
  X,
  UserCog,
  Plus,
  Pencil
} from 'lucide-vue-next'
import type { ClassGroup } from '../../../types/class-group.ts'
import classGroupService from '../../../services/class-group.service.ts'
import studentEnrollmentService from '../../../services/student-enrollment.service.ts'
import type { StudentEnrollment } from '../../../types/student-enrollment.ts'
import { getErrorMessage } from '../../../utils/errorMessage.ts'
import { alertConfirm, alertError, alertSuccess } from '../../../utils/alert.ts'
import type { TeachingAssignment } from '../../../types/teaching-assignment.ts'
import teachingAssignmentService from '../../../services/teaching-assignment.service.ts'

const route = useRoute()
const router = useRouter()

const classId = route.params.id as string
const classGroup = ref<ClassGroup | null>(null)
const studentEnrollments = ref<StudentEnrollment[]>([])
const teachingAssignments = ref<TeachingAssignment[]>([])
const isLoading = ref(false)
const isStudentEnrollmentLoading = ref(false)
const isTeachingAssignmentLoading = ref(false)
const activeTab = ref<'enrolled' | 'teacher-plotting'>(route.query.tab === 'teacher-plotting' ? 'teacher-plotting' : 'enrolled')
const deletingStudentEnrollmentId = ref<string | null>(null)
const deletingTeachingAssignmentId = ref<string | null>(null)

const fetchClassGroup = async () => {
  try {
    isLoading.value = true

    const response = await classGroupService.getClassGroupById(classId)
    classGroup.value = response.data

    await fetchStudentEnrollments()
    await fetchteachingAssignments()
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    isLoading.value = false
  }
}

const fetchStudentEnrollments = async () => {
  try {
    isStudentEnrollmentLoading.value = true

    const response = await studentEnrollmentService.getStudentEnrollmentByClass(classId)
    studentEnrollments.value = response.data
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    isStudentEnrollmentLoading.value = false
  }
}

const fetchteachingAssignments = async () => {
  try {
    isTeachingAssignmentLoading.value = true

    const response = await teachingAssignmentService.getTeachingAssignmentByClass(classId)
    teachingAssignments.value = response.data
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    isTeachingAssignmentLoading.value = false
  }
}

const goToEnrollPage = () => {
  router.push({ name: 'admin-class-group-enroll', params: { id: classId } })
}

const goToCreateTeachingAssignment = () => {
  router.push({ 
    name: 'admin-class-group-teaching-assignment-create', 
    params: { 
      id: classId 
    },
    query: { 
      tab: 'teacher-plotting' 
    },
  })
}

const goToEditTeachingAssignment = (teachingAssignmentId: string) => {
  router.push({
    name: 'admin-class-group-teaching-assignment-edit',
    params: {
      id: classId,
      assignmentId: teachingAssignmentId,
    },
    query: { 
      tab: 'teacher-plotting' 
    },
  })
}

const goToTransferStudent = (enrollmentId: string) => {
  const query: Record<string, string> = {}

  if (classGroup.value?.academicYearId) {
    query.academicYearId = classGroup.value.academicYearId
  }

  router.push({
    name: 'admin-class-group-enrollment-transfer',
    params: {
      id: classId,
      enrollmentId
    },
    query
  })
}

const handleDeleteStudentEnrollment = async (studentEnrollment: StudentEnrollment) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin mengeluarkan ${studentEnrollment.student.user.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    deletingStudentEnrollmentId.value = studentEnrollment.id

    await studentEnrollmentService.deleteStudentEnrollment(studentEnrollment.id)

    await fetchStudentEnrollments()
    await alertSuccess(`Data berhasil dihapus}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    deletingStudentEnrollmentId.value = null
  }
}

const handleDeleteTeachingAssignment = async (teachingAssignment: TeachingAssignment) => {
  const confirmation = await alertConfirm(`Apakah Anda yakin ingin menghapus ${teachingAssignment.teacher.user.name}?`)

  if (!confirmation.isConfirmed) return

  try {
    deletingTeachingAssignmentId.value = teachingAssignment.id

    await teachingAssignmentService.deleteTeachingAssignment(teachingAssignment.id)

    await fetchteachingAssignments()
    await alertSuccess(`Data berhasil dihapus}`)
  } catch (error) {
    alertError(getErrorMessage(error))
  } finally {
    deletingTeachingAssignmentId.value = null
  }
}

onMounted(() => {
  fetchClassGroup()
})
</script>

<template>
  <section class="space-y-4">
    <button @click="router.push({ name: 'admin-class-groups' })" class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
      <ArrowLeft class="h-4 w-4" /> Kembali ke Daftar Kelas
    </button>

    <div v-if="classGroup" class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div>
        <div class="flex items-center gap-3">
          <h1 class="text-xl font-bold tracking-tight text-slate-900">
            Rombel {{ classGroup.name }}
          </h1>
          <span class="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {{ classGroup.gradeLevel }}
          </span>
        </div>
        <p class="mt-1 text-xs text-slate-500 flex items-center gap-4">
          <span class="flex items-center gap-1"><UserCheck class="h-3.5 w-3.5 text-slate-400"/>
            Wali Kelas: {{ classGroup.homeroomTeacher.user.name }}
            <span v-if="classGroup.homeroomTeacher.academicDegree">
              , {{ classGroup.homeroomTeacher.academicDegree }}
            </span>
          </span>
        </p>
      </div>

      <div class="flex items-center gap-5">
        <div class="flex items-center gap-3">
          <div class="text-right">
            <p class="text-xs text-slate-400">Total Guru Pengajar</p>
            <p class="text-sm font-bold text-slate-900">{{ classGroup._count.teachingAssignments }} Guru</p>
          </div>
        </div>
  
        <div class="flex items-center gap-3">
          <div class="text-right">
            <p class="text-xs text-slate-400">Kapasitas Kelas</p>
            <p class="text-sm font-bold text-slate-900">{{ classGroup._count.enrollments }} / {{ classGroup.capacity === null ? "∞" : classGroup.capacity }} Siswa</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="mt-6 flex items-center justify-between border-b border-slate-200">
    <div class="flex gap-8">
      <button @click="activeTab = 'enrolled'" :class="[activeTab === 'enrolled' ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700 cursor-pointer', 'pb-3 border-b-2 text-xs transition-all flex items-center gap-2']">
        <Users class="h-4 w-4" />
        Siswa Terdaftar ({{ studentEnrollments.length }})
      </button>

      <button @click="activeTab = 'teacher-plotting'" :class="[activeTab === 'teacher-plotting' ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700 cursor-pointer', 'pb-3 border-b-2 text-xs transition-all flex items-center gap-2']">
        <UserCog class="h-4 w-4" />
        Penugasan Guru / Plotting ({{ teachingAssignments.length }})
      </button>
    </div>

    <div class="pb-2">
      <button v-if="activeTab === 'enrolled'" @click="goToEnrollPage" class="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <UserPlus class="h-3.5 w-3.5" /> Enroll Siswa ke Kelas
      </button>
      <button v-else @click="goToCreateTeachingAssignment" class="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer">
        <Plus class="h-3.5 w-3.5" /> Plotting Guru Baru
      </button>
    </div>
  </section>

  <section v-if="activeTab === 'enrolled'" class="mt-6 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">NISN</th>
            <th scope="col" class="px-3 py-3.5">Nama Siswa</th>
            <th scope="col" class="px-3 py-3.5">Status Akademik</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi Pengelolaan</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isStudentEnrollmentLoading">
            <td colspan="4" class="py-8 text-center text-slate-400">Memuat data siswa...</td>
          </tr>
          <tr v-else-if="studentEnrollments.length === 0">
            <td colspan="4" class="py-8 text-center text-slate-400">Belum ada siswa yang terdaftar di kelas ini.</td>
          </tr>
          <tr v-for="student in studentEnrollments" :key="student.id" class="hover:bg-slate-50 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-mono text-slate-400">
              {{ student.student.user.username }}
            </td>
            <td class="py-3.5 px-3 font-medium text-slate-900">
              {{ student.student.user.name }}
            </td>
            <td class="px-3 py-3.5">
              <span class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium" :class=" student.student.user.isActive === true ? 'text-emerald-700 border border-emerald-200 bg-emerald-50' : 'text-gray-700 border border-gray-200 bg-gray-50'">
                <span :class="student.student.user.isActive === true ? 'bg-emerald-600':'bg-gray-600' " class="h-1.5 w-1.5 rounded-full "></span> {{ student.student.user.isActive === true ? "Aktif" : "Nonaktif" }}
              </span>
            </td>
            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-2">
                <button @click="goToTransferStudent(student.id)" class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer">
                  <ArrowRightLeft class="h-3 w-3 text-slate-400" /> Transfer Kelas
                </button>
                <button @click="handleDeleteStudentEnrollment(student)" class="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50/50 px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer">
                  <Trash2 class="h-3 w-3" /> Keluarkan
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <section v-else class="mt-6 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-100 bg-slate-50 text-slate-500 font-medium">
          <tr>
            <th scope="col" class="py-3.5 pl-5 pr-3">NIP</th>
            <th scope="col" class="px-3 py-3.5">Nama Guru Pengampu</th>
            <th scope="col" class="px-3 py-3.5">Mata Pelajaran</th>
            <th scope="col" class="py-3.5 pl-3 pr-5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 text-slate-700">
          <tr v-if="isTeachingAssignmentLoading">
            <td colspan="4" class="py-8 text-center text-slate-400">Memuat data siswa...</td>
          </tr>
          <tr v-else-if="teachingAssignments.length === 0">
            <td colspan="4" class="py-8 text-center text-slate-400">Belum ada penugasan guru yang terdaftar di kelas ini.</td>
          </tr>

          <tr v-for="tp in teachingAssignments" :key="tp.id" class="hover:bg-slate-50 transition-colors">
            <td class="py-3.5 pl-5 pr-3 font-mono text-slate-400">{{ tp.teacher.user.username }}</td>
            <td class="py-3.5 px-3 font-medium text-slate-900">
              {{ tp.teacher.user.name }}
              <span v-if="tp.teacher.academicDegree">
              , {{ tp.teacher.academicDegree }}
            </span>
            </td>
            <td class="px-3 py-3.5">
              <p class="font-semibold text-teal-700">{{ tp.subject.name }}</p>
              <p class="mt-0.5 text-[11px] text-slate-400">Kode: {{ tp.subject.code }}</p>
            </td>
            <td class="py-3.5 pl-3 pr-5 text-right">
              <div class="flex items-center justify-end gap-2">
                <button @click="goToEditTeachingAssignment(tp.id)" class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer">
                  <Pencil class="h-3 w-3 text-slate-400" /> Edit Penugasan
                </button>
                <button @click="handleDeleteTeachingAssignment(tp)" class="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50/50 px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer">
                  <Trash2 class="h-3 w-3" /> Hapus Plotting
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>