import { AppError } from "../../utils/app-error";
import * as attendanceRepository from "./attedance.repository"
import * as studentEnrollmentRepository from "../enrollment/enrollment.repository"
import * as classGroupRepository from "../class-group/class-group.repository"
import { AttendanceHistoryQueryInput, AttendanceSummaryQueryInput, CreateAttendanceInput, UpdateAttendanceInput } from "./attedance.validation";
import { AttendanceStatus, UserRole } from "@prisma/client";

const getSchoolDate = () => {
  const dateString = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return new Date(`${dateString}T00:00:00.000Z`);
};

export const createAttendance = async (userId: string, data: CreateAttendanceInput) => {
  const assignment = await attendanceRepository.findTeachingAssignmentByTeacher(data.teachingAssignmentId, userId);

  if (!assignment) {
    throw new AppError(404, "Jadwal mengajar tidak ditemukan atau bukan milik Anda");
  }

  const date = getSchoolDate();

  const existingSession = await attendanceRepository.findSessionByAssignmentAndDate(data.teachingAssignmentId, date);

  if (existingSession) {
    throw new AppError(409, "Presensi untuk mata pelajaran dan kelas ini sudah dibuat pada tanggal tersebut");
  }

  const enrollments = await studentEnrollmentRepository.findAll(
    assignment.classGroup.id
  );

  if (enrollments.length === 0) {
    throw new AppError(400, "Belum ada siswa yang terdaftar pada kelas ini");
  }

  const enrollmentIds = new Set(
    enrollments.map((enrollment) => enrollment.id)
  );

  const submittedIds = data.records.map(
    (record) => record.studentEnrollmentId
  );

  if (new Set(submittedIds).size !== submittedIds.length) {
    throw new AppError(400, "Terdapat data siswa yang duplikat");
  }

  const invalidEnrollment = submittedIds.some(
    (id) => !enrollmentIds.has(id)
  );

  if (invalidEnrollment) {
    throw new AppError(400, "Terdapat siswa yang bukan anggota kelas ini");
  }

  if (submittedIds.length !== enrollments.length) {
    throw new AppError(400, "Presensi harus mencakup seluruh siswa dalam kelas");
  }

  return attendanceRepository.createSessionWithRecords({
    teachingAssignmentId: data.teachingAssignmentId,
    date,
    recordedByTeacherId: assignment.teacher.id,
    records: data.records,
  });
};

export const findSessionById = async (id: string, userId: string, role: UserRole) => {
    const session = await attendanceRepository.findSessionById(id);

    if (!session) {
        throw new AppError(404, "Data presensi tidak ditemukan");
    }

    if (role === UserRole.TEACHER && session.recordedByTeacher.userId !== userId) {
        throw new AppError(403, "Anda tidak memiliki akses untuk melihat presensi ini");
    }

    return {
        id: session.id,
        date: session.date,
        subject: session.teachingAssignment.subject,
        classGroup: session.teachingAssignment.classGroup,
        room: session.teachingAssignment.schedules[0]?.room.name ?? '-',
        recordedBy: session.recordedByTeacher.user.name,
        records: session.records.map((record) => ({
            studentEnrollmentId: record.studentEnrollmentId,
            student: {
                id: record.studentEnrollment.student.user.id,
                name: record.studentEnrollment.student.user.name,
                username: record.studentEnrollment.student.user.username,
            },
            status: record.status,
            notes: record.notes,
        })),
    };
};

export const updateAttendance = async (userId: string, id: string, data: UpdateAttendanceInput) => {
    const session = await attendanceRepository.findSessionById(id);

    if (!session) {
        throw new AppError(404, "Data presensi tidak ditemukan");
    }

    if (session.recordedByTeacher.userId !== userId) {
        throw new AppError(403, "Anda tidak memiliki akses untuk mengubah presensi ini");
    }

    const existingEnrollmentIds = new Set(session.records.map((record) => record.studentEnrollmentId));

    const submittedIds = data.records.map((record) => record.studentEnrollmentId);

    if (new Set(submittedIds).size !== submittedIds.length) {
        throw new AppError(400, "Terdapat data siswa yang duplikat");
    }

    const invalidEnrollment = submittedIds.some((id) => !existingEnrollmentIds.has(id));

    if (invalidEnrollment) {
        throw new AppError(400, "Terdapat siswa yang bukan anggota presensi ini");
    }

    if (submittedIds.length !== existingEnrollmentIds.size) {
        throw new AppError(400, "Update presensi harus mencakup seluruh siswa");
    }

    return attendanceRepository.updateSessionRecords(id, data.records);
};

export const findAllHistory = async (userId: string, role: UserRole, filters: AttendanceHistoryQueryInput) => {
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
        throw new AppError(400, "Tanggal awal tidak boleh melebihi tanggal akhir");
    }

    const teacherUserId = role === UserRole.TEACHER ? userId : undefined;

    const sessions = await attendanceRepository.findAllHistory(filters, teacherUserId);

    return sessions.map((session) => ({
        id: session.id,
        date: session.date,
        subject: session.teachingAssignment.subject,
        classGroup: session.teachingAssignment.classGroup,
        recordedBy: session.recordedByTeacher.user.name,
        totalStudents: session._count.records,
    }));
};

export const findAttendanceSummary = async (userId: string, role: UserRole, filters: AttendanceSummaryQueryInput) => {
    const classGroup = await classGroupRepository.findById(filters.classGroupId);

    if (!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan");
    }

    if (filters.academicYearId && classGroup.academicYearId !== filters.academicYearId) {
        throw new AppError(400, "Kelas tidak terdaftar pada tahun ajaran yang dipilih");
    }

    const teacherUserId = role === UserRole.TEACHER ? userId : undefined;

    if (teacherUserId) {
        const assignment = await attendanceRepository.findTeacherAssignmentByClassGroup(filters.classGroupId, teacherUserId);

        if (!assignment) {
            throw new AppError(403, "Anda tidak memiliki akses ke rekap kelas ini");
        }
    }

    const [enrollments, records] = await Promise.all([
        studentEnrollmentRepository.findAll(filters.classGroupId),
        attendanceRepository.findRecordsForSummary(filters, teacherUserId),
    ]);

    const createStatusCount = (): Record<AttendanceStatus, number> => ({
        PRESENT: 0,
        SICK: 0,
        PERMITTED: 0,
        ALPHA: 0,
        LATE: 0,
    });

    const summaryMap = new Map(
        enrollments.map((enrollment) => [
            enrollment.id,
            {
                studentEnrollmentId: enrollment.id,
                studentId: enrollment.student.id,
                name: enrollment.student.user.name,
                username: enrollment.student.user.username,
                ...createStatusCount(),
                total: 0,
            },
        ])
    );

    for (const record of records) {
        const student = summaryMap.get(record.studentEnrollmentId);

        if (!student) continue;

        student[record.status]++;
        student.total++;
    }

    const students = Array.from(summaryMap.values());

    const totals = createStatusCount();

    for (const student of students) {
        for (const status of Object.values(AttendanceStatus)) {
            totals[status] += student[status];
        }
    }

    return {
        classGroup,
        totalStudents: students.length,
        totals: {
            ...totals,
            total: Object.values(totals).reduce((sum, count) => sum + count, 0),
        },
        students,
    };
};

export const findMySubjects = async (userId: string) => {
    const assignments = await attendanceRepository.findStudentSubjectSchedules(userId);

    return assignments.map((assignment) => {
        const schedules = assignment.schedules.reduce((result, schedule) => {
            const existingDay = result.find((item) => item.dayOfWeek === schedule.dayOfWeek);

            const timeSlot = {
                id: schedule.timeSlot.id,
                name: schedule.timeSlot.name,
                startTime: schedule.timeSlot.startTime,
                endTime: schedule.timeSlot.endTime,
                room: schedule.room,
            };

            if (existingDay) {
                existingDay.timeSlots.push(timeSlot);
            } else {
                result.push({
                    dayOfWeek: schedule.dayOfWeek,
                    timeSlots: [timeSlot],
                });
            }

            return result;
        }, [] as {
            dayOfWeek: typeof assignment.schedules[number]["dayOfWeek"];
            timeSlots: {
                id: string;
                name: string;
                startTime: string;
                endTime: string;
                room: typeof assignment.schedules[number]["room"];
            }[];
        }[]);

        return {
            teachingAssignmentId: assignment.id,
            subject: assignment.subject,
            teacher: assignment.teacher.user.name,
            classGroup: assignment.classGroup.name,
            academicYear: assignment.classGroup.academicYear,
            schedules,
            totalMeetings: assignment.attendanceSessions.length,
        };
    });
};

export const findMySubjectHistory = async (userId: string, teachingAssignmentId: string) => {
    const sessions = await attendanceRepository.findStudentSubjectHistory(
        userId,
        teachingAssignmentId
    );

    if (sessions.length === 0) {
        const assignments = await attendanceRepository.findStudentSubjectSchedules(userId);

        const assignmentExists = assignments.some(
            (assignment) => assignment.id === teachingAssignmentId
        );

        if (!assignmentExists) {
            throw new AppError(404, "Mata pelajaran tidak ditemukan");
        }
    }

    const assignment = sessions[0]?.teachingAssignment;

    return {
        subject: assignment?.subject ?? null,
        teacher: assignment?.teacher.user.name ?? null,
        classGroup: assignment?.classGroup.name ?? null,
        totalMeetings: sessions.length,
        meetings: sessions.map((session, index) => ({
            meetingNumber: index + 1,
            attendanceSessionId: session.id,
            date: session.date,
            status: session.records[0]?.status ?? null,
            notes: session.records[0]?.notes ?? null,
        })),
    };
};

export const findChildSubjects = async (parentUserId: string, studentId: string) => {
    const relation = await attendanceRepository.findParentStudent(parentUserId, studentId);

    if (!relation) {
        throw new AppError(403, "Anda tidak memiliki akses ke data siswa ini");
    }

    const assignments = await attendanceRepository.findParentSubjectSchedules(studentId);

    return assignments.map((assignment) => {
        const schedules = assignment.schedules.reduce((result, schedule) => {
            const existingDay = result.find(
                (item) => item.dayOfWeek === schedule.dayOfWeek
            );

            const timeSlot = {
                id: schedule.timeSlot.id,
                name: schedule.timeSlot.name,
                startTime: schedule.timeSlot.startTime,
                endTime: schedule.timeSlot.endTime,
                room: schedule.room,
            };

            if (existingDay) {
                existingDay.timeSlots.push(timeSlot);
            } else {
                result.push({
                    dayOfWeek: schedule.dayOfWeek,
                    timeSlots: [timeSlot],
                });
            }

            return result;
        }, [] as {
            dayOfWeek: typeof assignment.schedules[number]["dayOfWeek"];
            timeSlots: {
                id: string;
                name: string;
                startTime: string;
                endTime: string;
                room: typeof assignment.schedules[number]["room"];
            }[];
        }[]);

        return {
            teachingAssignmentId: assignment.id,
            subject: assignment.subject,
            teacher: assignment.teacher.user.name,
            classGroup: assignment.classGroup.name,
            academicYear: assignment.classGroup.academicYear,
            schedules,
            totalMeetings: assignment.attendanceSessions.length,
        };
    });
};

export const findChildSubjectHistory = async (parentUserId: string, studentId: string, teachingAssignmentId: string) => {
    const relation = await attendanceRepository.findParentStudent(parentUserId, studentId);

    if (!relation) {
        throw new AppError(403, "Anda tidak memiliki akses ke data siswa ini");
    }

    const assignments = await attendanceRepository.findParentSubjectSchedules(studentId);

    const assignment = assignments.find((item) => item.id === teachingAssignmentId);

    if (!assignment) {
        throw new AppError(404, "Mata pelajaran tidak ditemukan");
    }

    const sessions = await attendanceRepository.findParentSubjectHistory(studentId, teachingAssignmentId);

    return {
        subject: assignment.subject,
        teacher: assignment.teacher.user.name,
        classGroup: assignment.classGroup.name,
        totalMeetings: sessions.length,
        meetings: sessions.map((session, index) => ({
            meetingNumber: index + 1,
            attendanceSessionId: session.id,
            date: session.date,
            status: session.records[0]?.status ?? null,
            notes: session.records[0]?.notes ?? null,
        })),
    };
};