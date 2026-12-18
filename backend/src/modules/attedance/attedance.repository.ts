import { AttendanceStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { AttendanceHistoryQueryInput, AttendanceSummaryQueryInput, UpdateAttendanceInput } from "./attedance.validation";

export const findSessionByAssignmentAndDate = (teachingAssignmentId: string, date: Date) => {
    return prisma.attendanceSession.findUnique({
        where: {
            teachingAssignmentId_date: {
                teachingAssignmentId,
                date,
            },
        },
        include: {
            records: true,
        },
    });
};

export const findTeachingAssignmentByTeacher = (teachingAssignmentId: string, userId: string) => {
    return prisma.teachingAssignment.findFirst({
        where: {
            id: teachingAssignmentId,
            teacher: {
                userId,
            },
            classGroup: {
                academicYear: {
                    is: {
                        isActive: true,
                    },
                },
            },
        },
        include: {
            teacher: {
                select: {
                    id: true,
                },
            },
            classGroup: {
                select: {
                    id: true,
                },
            },
        },
    });
};

export const createSessionWithRecords = async (data: {
    teachingAssignmentId: string;
    date: Date;
    recordedByTeacherId: string;
    records: {
        studentEnrollmentId: string;
        status: AttendanceStatus;
        notes?: string | null;
    }[];
}) => {
    return prisma.$transaction(async (tx) => {
        const session = await tx.attendanceSession.create({
            data: {
                teachingAssignmentId: data.teachingAssignmentId,
                date: data.date,
                recordedByTeacherId: data.recordedByTeacherId,
            },
        });

        await tx.attendanceRecord.createMany({
            data: data.records.map((record) => ({
                attendanceSessionId: session.id,
                studentEnrollmentId: record.studentEnrollmentId,
                status: record.status,
                notes: record.notes ?? null,
            })),
        });

        return tx.attendanceSession.findUniqueOrThrow({
            where: {
                id: session.id,
            },
            include: {
                records: true,
            },
        });
    });
};

export const findSessionById = async (id: string) => {
    return prisma.attendanceSession.findUnique({
        where: {
            id
        },
        include: {
            teachingAssignment: {
                include: {
                    subject: {
                        select: {
                            name: true,
                        },
                    },
                    classGroup: {
                        select: {
                            name: true,
                        },
                    },
                    schedules: {
                        select: {
                            room: {
                                select: {
                                    name: true
                                }
                            }
                        }
                    }
                },
            },
            recordedByTeacher: {
                select: {
                    userId: true,
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            records: {
                include: {
                    studentEnrollment: {
                        include: {
                            student: {
                                include: {
                                    user: {
                                        select: {
                                            id: true,
                                            name: true,
                                            username: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    studentEnrollment: {
                        student: {
                            user: {
                                name: "asc",
                            },
                        },
                    },
                },
            },
        },
    });
};

export const updateSessionRecords = async (id: string, records: UpdateAttendanceInput["records"]) => {
    return prisma.$transaction(async (tx) => {
        await Promise.all(
            records.map((record) =>
                tx.attendanceRecord.update({
                    where: {
                        attendanceSessionId_studentEnrollmentId: {
                            attendanceSessionId: id,
                            studentEnrollmentId: record.studentEnrollmentId,
                        },
                    },
                    data: {
                        status: record.status,
                        notes: record.notes ?? null,
                    },
                })
            )
        );

        await tx.attendanceSession.update({
            where: {
                id
            },
            data: {},
        });

        return tx.attendanceSession.findUnique({
            where: {
                id
            },
            include: {
                records: true,
            },
        });
    });
};

export const findAllHistory = async (filters: AttendanceHistoryQueryInput, teacherUserId?: string) => {
    return prisma.attendanceSession.findMany({
        where: {
            ...(teacherUserId && {
                recordedByTeacher: {
                    userId: teacherUserId,
                },
            }),
            teachingAssignment: {
                ...(filters.classGroupId && {
                    classGroupId: filters.classGroupId,
                }),
                ...(filters.teacherId && {
                    teacherId: filters.teacherId,
                }),
                ...(filters.subjectId && {
                    subjectId: filters.subjectId,
                }),
                ...(filters.academicYearId && {
                    classGroup: {
                        academicYearId: filters.academicYearId,
                    },
                }),
            },
            ...(filters.startDate || filters.endDate
                ? {
                      date: {
                          ...(filters.startDate && {
                              gte: filters.startDate,
                          }),
                          ...(filters.endDate && {
                              lte: filters.endDate,
                          }),
                      },
                  }
                : {}),
        },
        include: {
            teachingAssignment: {
                include: {
                    subject: {
                        select: {
                            name: true,
                        },
                    },
                    classGroup: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            recordedByTeacher: {
                select: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    records: true,
                },
            },
        },
        orderBy: [
            { date: "desc" },
            { createdAt: "desc" },
        ],
    });
};

export const findTeacherAssignmentByClassGroup = async (classGroupId: string, userId: string) => {
    return prisma.teachingAssignment.findFirst({
        where: {
            classGroupId,
            teacher: {
                userId,
            },
        },
        select: {
            id: true,
        },
    });
};

export const findRecordsForSummary = async (filters: AttendanceSummaryQueryInput, teacherUserId?: string) => {
    return prisma.attendanceRecord.findMany({
        where: {
            attendanceSession: {
                teachingAssignment: {
                    classGroupId: filters.classGroupId,
                    ...(teacherUserId && {
                        teacher: {
                            userId: teacherUserId,
                        },
                    }),
                    ...(filters.academicYearId && {
                        classGroup: {
                            academicYearId: filters.academicYearId,
                        },
                    }),
                }
            },
        },
        select: {
            studentEnrollmentId: true,
            status: true,
        },
    });
};

export const findStudentSubjectSchedules = async (userId: string) => {
    return prisma.teachingAssignment.findMany({
        where: {
            classGroup: {
                academicYear: {
                    isActive: true,
                },
                enrollments: {
                    some: {
                        student: {
                            userId,
                        },
                    },
                },
            },
        },
        include: {
            subject: {
                select: {
                    id: true,
                    name: true,
                },
            },
            attendanceSessions: {
                where: {
                    records: {
                        some: {
                            studentEnrollment: {
                                student: {
                                    userId,
                                },
                            },
                        },
                    },
                },
                select: {
                    id: true,
                    date: true,
                },
            },
            teacher: {
                select: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            classGroup: {
                select: {
                    id: true,
                    name: true,
                    academicYear: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            schedules: {
                include: {
                    timeSlot: {
                        select: {
                            id: true,
                            name: true,
                            startTime: true,
                            endTime: true,
                        },
                    },
                    room: {
                        select: {
                            id: true,
                            code: true,
                            name: true,
                        },
                    },
                },
                orderBy: [
                    {
                        dayOfWeek: "asc",
                    },
                    {
                        timeSlot: {
                            startTime: "asc",
                        },
                    },
                ],
            },
        },
        orderBy: {
            subject: {
                name: "asc",
            },
        },
    });
};

export const findStudentSubjectHistory = (userId: string, teachingAssignmentId: string) => {
    return prisma.attendanceSession.findMany({
        where: {
            teachingAssignmentId,
            teachingAssignment: {
                classGroup: {
                    academicYear: {
                        isActive: true,
                    },
                    enrollments: {
                        some: {
                            student: {
                                userId,
                            },
                        },
                    },
                },
            },
            records: {
                some: {
                    studentEnrollment: {
                        student: {
                            userId,
                        },
                    },
                },
            },
        },
        include: {
            teachingAssignment: {
                include: {
                    subject: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    teacher: {
                        select: {
                            user: {
                                select: {
                                    name: true,
                                },
                            },
                        },
                    },
                    classGroup: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            records: {
                where: {
                    studentEnrollment: {
                        student: {
                            userId,
                        },
                    },
                },
                select: {
                    status: true,
                    notes: true,
                },
            },
        },
        orderBy: {
            date: "asc",
        },
    });
};

export const findParentStudent = (parentUserId: string, studentId: string) => {
    return prisma.parentStudent.findFirst({
        where: {
            studentId,
            parent: {
                userId: parentUserId,
            },
        },
        select: {
            id: true,
        },
    });
};

export const findParentSubjectSchedules = async (studentId: string) => {
    return prisma.teachingAssignment.findMany({
        where: {
            classGroup: {
                academicYear: {
                    isActive: true,
                },
                enrollments: {
                    some: {
                        studentId,
                    },
                },
            },
        },
        include: {
            subject: {
                select: {
                    id: true,
                    name: true,
                },
            },
            teacher: {
                select: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            classGroup: {
                select: {
                    id: true,
                    name: true,
                    academicYear: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            schedules: {
                include: {
                    timeSlot: {
                        select: {
                            id: true,
                            name: true,
                            startTime: true,
                            endTime: true,
                        },
                    },
                    room: {
                        select: {
                            id: true,
                            code: true,
                            name: true,
                        },
                    },
                },
                orderBy: [
                    { dayOfWeek: "asc" },
                    { timeSlot: { startTime: "asc" } },
                ],
            },
            attendanceSessions: {
                where: {
                    records: {
                        some: {
                            studentEnrollment: {
                                studentId,
                            },
                        },
                    },
                },
                select: {
                    id: true,
                    date: true,
                },
            },
        },
        orderBy: {
            subject: {
                name: "asc",
            },
        },
    });
};

export const findParentSubjectHistory = (studentId: string, teachingAssignmentId: string) => {
    return prisma.attendanceSession.findMany({
        where: {
            teachingAssignmentId,
            teachingAssignment: {
                classGroup: {
                    academicYear: {
                        isActive: true,
                    },
                    enrollments: {
                        some: {
                            studentId,
                        },
                    },
                },
            },
            records: {
                some: {
                    studentEnrollment: {
                        studentId,
                    },
                },
            },
        },
        include: {
            teachingAssignment: {
                include: {
                    subject: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    teacher: {
                        select: {
                            user: {
                                select: {
                                    name: true,
                                },
                            },
                        },
                    },
                    classGroup: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            records: {
                where: {
                    studentEnrollment: {
                        studentId,
                    },
                },
                select: {
                    status: true,
                    notes: true,
                },
            },
        },
        orderBy: {
            date: "asc",
        },
    });
};