import type { AttendanceSession } from "./attendance"
import type { RoomType } from "./room"

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface ScheduleTimeSLotInfo {
  id: string
  name: string
  startTime: string
  endTime: string
  isBreak: boolean
}

export interface ScheduleSubjectInfo {
  id: string
  name: string
  code: string 
}

export interface ScheduleRoomInfo {
  id: string
  name: string
  code: string
  type: RoomType
  capacity?: number | null
  isActive: boolean
}

export interface ScheduleUserInfo {
  id: string
  name: string
  username: string
}

export interface TeacherInfo {
  id: string
  academicDegree: string | null
  user: ScheduleUserInfo
}

export interface TeachingAssignmentInfo {
  id: string
  teacher: TeacherInfo
  subject: ScheduleSubjectInfo
}

export interface Schedule {
  id: string
  dayOfWeek: DayOfWeek
  timeSlotId: string
  teachingAssignmentId: string
  roomId: string
  timeSlot: ScheduleTimeSLotInfo,
  teachingAssignment: TeachingAssignmentInfo,
  room: ScheduleRoomInfo
}

export interface ShceduleCLassGroupInfo {
  id: string
  name: string
  academicYearId: string
  homeroomTeacherId: string
  gradeLevel: number
  capacity: number
}

export interface ScheduleTimeSlotTeacherInfo {
  scheduleId: string
  timeSlot: ScheduleTimeSLotInfo
  room: ScheduleRoomInfo
}

export interface ScheduleLessonInfo {
  teachingAssignmentId: string
  dayOfWeek: DayOfWeek
  subject: ScheduleSubjectInfo
  classGroup: ShceduleCLassGroupInfo
  timeSlots: ScheduleTimeSlotTeacherInfo[]
}


export interface ScheduleForTeacher {
  dayOfWeek: DayOfWeek,
  lessons: ScheduleLessonInfo[]
}

export interface TeacherWeeklyScheduleResponse {
    date: string;
    dayOfWeek: DayOfWeek;
    days: ScheduleForTeacher[];
}

export interface ScheduleLessonTodayInfo {
  teachingAssignmentId: string;
  subject: ScheduleSubjectInfo
  classGroup: ShceduleCLassGroupInfo
  teacherId: string;
  attendanceSession: AttendanceSession
  timeSlots: ScheduleTimeSlotTeacherInfo[]
}

export interface TeacherWeeklyScheduleTodayResponse {
  date: string;
  dayOfWeek: string;
  lessons: ScheduleLessonTodayInfo[]
}

export interface ScheduleQuery {
  classGroupId: string
}

export interface CreateScheduleRequest {
    dayOfWeek: DayOfWeek
    timeSlotId: string;
    teachingAssignmentId: string
    roomId: string
}

export type UpdateScheduleRequest = Partial<CreateScheduleRequest>