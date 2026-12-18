import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/admin/DashboardView.vue'
import LoginView from '../views/auth/LoginView.vue'
import { setupGuards } from './guards.ts'
import ClassGroupView from '../views/admin/ClassGroup/ClassGroupView.vue'
import ClassGroupDetailView from '../views/admin/ClassGroup/ClassGroupDetailView.vue'
import ClassGroupFormView from '../views/admin/ClassGroup/ClassGroupFormView.vue'
import EnrollStudentView from '../views/admin/ClassGroup/EnrollStudentView.vue'
import TransferStudentView from '../views/admin/ClassGroup/TransferStudentView.vue'
import TeachingAssignmentFormView from '../views/admin/ClassGroup/TeachingAssignmentFormView.vue'
import SubjectView from '../views/admin/Subject/SubjectView.vue'
import SubjectFormView from '../views/admin/Subject/SubjectFormView.vue'
import RoomView from '../views/admin/Room/RoomView.vue'
import RoomFormView from '../views/admin/Room/RoomFormView.vue'
import TimeSlotView from '../views/admin/TimeSlot/TimeSlotView.vue'
import TimeSlotFormView from '../views/admin/TimeSlot/TimeSlotFormView.vue'
import AcademicYearView from '../views/admin/AcademicYear/AcademicYearView.vue'
import AcademicYearFormView from '../views/admin/AcademicYear/AcademicYearFormView.vue'
import SemesterView from '../views/admin/AcademicYear/SemesterView.vue'
import ScheduleView from '../views/admin/Schedule/ScheduleView.vue'
import ScheduleFormView from '../views/admin/Schedule/ScheduleFormView.vue'
import SemesterFormView from '../views/admin/AcademicYear/SemesterFormView.vue'
import TeacherListView from '../views/admin/Teacher/TeacherListView.vue'
import TeacherDetailView from '../views/admin/Teacher/TeacherDetailView.vue'
import TeacherFormView from '../views/admin/Teacher/TeacherFormView.vue'
import StudentListView from '../views/admin/Student/StudentListView.vue'
import StudentDetailView from '../views/admin/Student/StudentDetailView.vue'
import StudentFormView from '../views/admin/Student/StudentFormView.vue'
import ParentListView from '../views/admin/Parent/ParentListView.vue'
import ParentDetailView from '../views/admin/Parent/ParentDetailView.vue'
import ParentFormView from '../views/admin/Parent/ParentFormView.vue'
import ParentStudentFormView from '../views/admin/Parent/ParentStudentFormView.vue'
import AttendanceHistoryView from '../views/admin/Attedance/AttendanceHistoryView.vue'
import AttendanceHistoryDetailView from '../views/admin/Attedance/AttendanceHistoryDetailView.vue'
import AttendanceSummaryView from '../views/admin/Attedance/AttendanceSummaryView.vue'
import DashboardLayout from '../layouts/DashboardLayout.vue'
import TeacherAttendanceView from '../views/teacher/Attendance/TeacherAttendanceView.vue'
import TeacherFillAttendanceView from '../views/teacher/Attendance/TeacherFillAttendanceView.vue'
import TeacherAttendanceHistoryView from '../views/teacher/Attendance/TeacherAttendanceHistoryView.vue'
import TeacherAttendanceSummaryView from '../views/teacher/Attendance/TeacherAttendanceSummaryView.vue'
import TeacherScheduleView from '../views/teacher/Schedule/TeacherScheduleView.vue'
import TeacherAttendanceDetailView from '../views/teacher/Attendance/TeacherAttendanceDetailView.vue'
import TeacherUpdateAttendanceView from '../views/teacher/Attendance/TeacherUpdateAttendanceView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/:pathMatch(.*)*',
      redirect: '/admin'
    },
    {
        path: '/login',
        name: 'login',
        component: LoginView,
        meta: {
            title: 'Login',
            guestOnly: true,
        },
    },
    {
      path: '/admin',
      component: DashboardLayout,
      meta: {
        requiresAuth: true,
        roles: ['ADMIN', 'PRINCIPAL']
      },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: DashboardView,
          meta: { title: 'Dashboard' }
        },
        {
          path: 'teachers',
          name: 'admin-teachers',
          component: TeacherListView,
          meta: { title: 'Data Guru' }
        },
        {
          path: 'teachers/:id',
          name: 'admin-teacher-detail',
          component: TeacherDetailView,
          meta: { title: 'Detail data Guru' }
        },
        {
          path: 'teachers/create',
          name: 'admin-teacher-create',
          component: TeacherFormView,
          meta: { title: 'Tambah Data Guru' }
        },
        {
          path: 'teachers/:id/edit',
          name: 'admin-teacher-edit',
          component: TeacherFormView,
          meta: { title: 'Edit Data Guru' }
        },
        {
          path: 'students',
          name: 'admin-students',
          component: StudentListView,
          meta: { title: 'Data Siswa' }
        },
        {
          path: 'students/:id',
          name: 'admin-student-detail',
          component: StudentDetailView,
          meta: { title: 'Detail data Siswa' }
        },
        {
          path: 'students/create',
          name: 'admin-student-create',
          component: StudentFormView,
          meta: { title: 'Tambah Data Siswa' }
        },
        {
          path: 'students/:id/edit',
          name: 'admin-student-edit',
          component: StudentFormView,
          meta: { title: 'Edit Data Siswa' }
        },
        {
          path: 'parents',
          name: 'admin-parents',
          component: ParentListView,
          meta: { title: 'Data Orang Tua' }
        },
        {
          path: 'parents/:id',
          name: 'admin-parent-detail',
          component: ParentDetailView,
          meta: { title: 'Detail data Orang Tua' }
        },
        {
          path: 'parents/create',
          name: 'admin-parent-create',
          component: ParentFormView,
          meta: { title: 'Tambah Data Orang Tua' }
        },
        {
          path: 'parents/:id/edit',
          name: 'admin-parent-edit',
          component: ParentFormView,
          meta: { title: 'Edit Data Orang Tua' }
        },
        {
          path: 'parents/students/create',
          name: 'admin-parent-student-create',
          component: ParentStudentFormView,
          meta: { title: 'Tambah Hubungan Siswa' }
        },
        {
          path: 'parents/students/:id/edit',
          name: 'admin-parent-student-edit',
          component: ParentStudentFormView,
          meta: { title: 'Edit Hubungan Siswa' }
        },
        {
          path: 'academic-years',
          name: 'admin-academic-years',
          component: AcademicYearView,
          meta: { title: 'Tahun Ajaran & Semester' }
        },
        {
          path: 'academic-years/create',
          name: 'admin-academic-year-create',
          component: AcademicYearFormView,
          meta: { title: 'Tambah Tahun Ajaran' }
        },
        {
          path: 'academic-years/:id/edit',
          name: 'admin-academic-year-edit',
          component: AcademicYearFormView,
          meta: { title: 'Edit Tahun Ajaran' }
        },
        {
          path: 'semesters/:id',
          name: 'admin-semesters',
          component: SemesterView,
          meta: { title: 'Semester' }
        },
        {
          path: 'semesters/create',
          name: 'admin-semester-create',
          component: SemesterFormView,
          meta: { title: 'Tambah Semester' }
        },
        {
          path: 'semesters/:id/edit',
          name: 'admin-semester-edit',
          component: SemesterFormView,
          meta: { title: 'Edit Semester' }
        },
        {
          path: 'class-groups',
          name: 'admin-class-groups',
          component: ClassGroupView,
          meta: { title: 'Daftar Kelas' }
        },
        {
          path: 'class-groups/:id',
          name: 'admin-class-group-detail',
          component: ClassGroupDetailView,
          meta: { title: 'Detail Kelas' }
        },
        {
          path: 'class-groups/create',
          name: 'admin-class-group-create',
          component: ClassGroupFormView,
          meta: { title: 'Tambah Kelas' }
        },
        {
          path: 'class-groups/:id/edit',
          name: 'admin-class-group-edit',
          component: ClassGroupFormView,
          meta: { title: 'Edit Kelas' }
        },
        {
          path: 'class-groups/:id/enrollments/:enrollmentId/transfer',
          name: 'admin-class-group-enrollment-transfer',
          component: TransferStudentView,
          meta: { title: 'Edit Kelas' }
        },
        {
          path: 'class-groups/:id/enroll',
          name: 'admin-class-group-enroll',
          component: EnrollStudentView,
          meta: { title: 'Pendaftaran Siswa' }
        },
        {
          path: 'class-groups/:id/teaching-assignments/create',
          name: 'admin-class-group-teaching-assignment-create',
          component: TeachingAssignmentFormView,
          meta: { title: 'Buat Penugasan Guru' }
        },
        {
          path: 'class-groups/:id/teaching-assignments/:assignmentId/edit',
          name: 'admin-class-group-teaching-assignment-edit',
          component: TeachingAssignmentFormView,
          meta: { title: 'Edit Penugasan Guru' }
        },
        {
          path: 'rooms',
          name: 'admin-rooms',
          component: RoomView,
          meta: { title: 'Ruangan' }
        },
        {
          path: 'rooms/create',
          name: 'admin-room-create',
          component: RoomFormView,
          meta: { title: 'Tambah Ruangan' }
        },
        {
          path: 'rooms/:id/edit',
          name: 'admin-room-edit',
          component: RoomFormView,
          meta: { title: 'Edit Ruangan' }
        },
        {
          path: 'subjects',
          name: 'admin-subjects',
          component: SubjectView,
          meta: { title: 'Mata Pelajaran' }
        },
        {
          path: 'subjects/create',
          name: 'admin-subject-create',
          component: SubjectFormView,
          meta: { title: 'Tambah Mata Pelajaran' }
        },
        {
          path: 'subjects/:id/edit',
          name: 'admin-subject-edit',
          component: SubjectFormView,
          meta: { title: 'Edit Mata Pelajaran' }
        },
        {
          path: 'time-slots',
          name: 'admin-time-slots',
          component: TimeSlotView,
          meta: { title: 'Slot Waktu' }
        },
        {
          path: 'time-slots/create',
          name: 'admin-time-slot-create',
          component: TimeSlotFormView,
          meta: { title: 'Tambah Slot Waktu' }
        },
        {
          path: 'time-slots/:id/edit',
          name: 'admin-time-slot-edit',
          component: TimeSlotFormView,
          meta: { title: 'Edit Slot Waktu' }
        },
        {
          path: 'schedules',
          name: 'admin-schedules',
          component: ScheduleView,
          meta: { title: 'Jadwal Pelajaran' }
        },
        {
          path: 'schedules/create',
          name: 'admin-schedule-create',
          component: ScheduleFormView,
          meta: { title: 'Tambah Jadwal Pelajaran' }
        },
        {
          path: 'schedules/:id/edit',
          name: 'admin-schedule-edit',
          component: ScheduleFormView,
          meta: { title: 'Edit Jadwal Pelajaran' }
        },
        {
          path: 'attendances',
          name: 'admin-attendances',
          component: AttendanceHistoryView,
          meta: { title: 'Riwayat Kehadiran' }
        },
        {
          path: 'attendances/:id',
          name: 'admin-attendance-detail',
          component: AttendanceHistoryDetailView,
          meta: { title: 'Detail Kehadiran' }
        },
        {
          path: 'attendances/summary',
          name: 'admin-attendance-summary',
          component: AttendanceSummaryView,
          meta: { title: 'Ringkasan Kehadiran' }
        },
      ]
    },
    {
      path: '/teacher',
      component: DashboardLayout,
      meta: {
        requiresAuth: true,
        roles: ['TEACHER']
      },
      children: [
        {
          path: 'dashboard',
          name: 'teacher-dashboard',
          component: DashboardView,
          meta: { title: 'Dasboard' }
        },
        {
          path: 'schedules',
          name: 'teacher-schedules',
          component: TeacherScheduleView,
          meta: { title: 'Jadwal Mengajar' }
        },
        {
          path: 'attendances',
          name: 'teacher-attendances',
          component: TeacherAttendanceView,
          meta: { title: 'Input Absensi' }
        },
        {
          path: 'attendances/create',
          name: 'teacher-attendance-create',
          component: TeacherFillAttendanceView,
          meta: { title: 'Isi Absensi' }
        },
        {
          path: 'attendances/:id/edit',
          name: 'teacher-attendance-edit',
          component: TeacherUpdateAttendanceView,
          meta: { title: 'Edit Absensi' }
        },
        {
          path: 'attendances/history',
          name: 'teacher-attendance-history',
          component: TeacherAttendanceHistoryView,
          meta: { title: 'Riwayat Kehadiran' }
        },
        {
          path: 'attendances/history/:id/detail',
          name: 'teacher-attendance-detail',
          component: TeacherAttendanceDetailView,
          meta: { title: 'Detail Kehadiran' }
        },
        {
          path: 'attendances/summary',
          name: 'teacher-attendance-summary',
          component: TeacherAttendanceSummaryView,
          meta: { title: 'Ringkasan Kehadiran' }
        }
      ]
    }
  ],
})

setupGuards(router);

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | School Information System` : 'School Information System';
});


export default router
