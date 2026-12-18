export type AttendanceStatus = 'PRESENT' | 'SICK' | 'PERMITTED' | 'ALPHA' | 'LATE';

export interface AttendanceSubject {
    name: string;
}

export interface AttendanceClassGroup {
    name: string;
}

export interface AttendanceSession {
    id: string;
    date: string;
    subject: AttendanceSubject;
    classGroup: AttendanceClassGroup;
    recordedBy: string;
    totalStudents: number;
}

export interface AttendanceStudent {
    id: string;
    name: string;
    username: string;
}

export interface AttendanceSessionRecord {
    studentEnrollmentId: string;
    student: AttendanceStudent;
    status: AttendanceStatus;
    notes: string | null;
}

export interface AttendanceSessionDetail {
    id: string;
    date: string;
    subject: AttendanceSubject;
    classGroup: AttendanceClassGroup;
    room: string;
    recordedBy: string;
    records: AttendanceSessionRecord[];
}

export interface AttendanceSessionQuery {
    academicYearId?: string;
    classGroupId?: string;
    teacherId?: string;
    subjectId?: string;
    startDate?: string;
    endDate?: string;
}

export interface AttendanceAcademicYear {
    id: string;
    name: string;
}

export interface AttendanceHomeRoomTeacherUser {
    id: string;
    name: string;
    username: string;
}

export interface AttendanceHomeRoomTeacher {
    academicDegree: string | null;
    user: AttendanceHomeRoomTeacherUser;
}

export interface AttendanceRecapCount {
    enrollments: number;
    teachingAssignments: number;
}

export interface AttendanceClassGroup {
    id: string;
    academicYearId: string;
    homeroomTeacherId: string | null;
    name: string;
    gradeLevel: number;
    capacity: number;
    createdAt: string;
    updatedAt: string;
    academicYear: AttendanceAcademicYear;
    homeroomTeacher: AttendanceHomeRoomTeacher;
    _count: AttendanceRecapCount;
}

export interface AttendanceTotals {
    PRESENT: number;
    SICK: number;
    PERMITTED: number;
    ALPHA: number;
    LATE: number;
    total: number;
}

export interface AttendanceStudent extends AttendanceTotals {
    studentEnrollmentId: string;
    studentId: string;
    name: string;
    username: string;
}

export interface AttendanceRecap {
    classGroup: AttendanceClassGroup;
    totalStudents: number;
    totals: AttendanceTotals;
    students: AttendanceStudent[];
}

export interface AttendanceRecapQuery {
    classGroupId?: string;
    academicYearId?: string;
    subjectId?: string;
    startDate?: string;
    endDate?: string;
}

export interface AttendanceRecordInput {
  studentEnrollmentId: string
  status: AttendanceStatus
}

export interface CreateAttendanceInput {
  teachingAssignmentId: string
  records: AttendanceRecordInput[]
}

export interface UpdateAttendanceInput {
  records: AttendanceRecordInput[]
}