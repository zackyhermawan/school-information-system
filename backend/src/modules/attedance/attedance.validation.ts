import { z } from "zod";
import { AttendanceStatus } from "@prisma/client";

export const idParamSchema = z.object({
    id: z.string().uuid(),
});

export const teachingAssignmentParamSchema = z.object({
    teachingAssignmentId: z.string().uuid(),
});

export const studentParamsSchema = z.object({
    studentId: z.string().uuid(),
});

export const attendanceQuerySchema = z.object({
    date: z.coerce.date().optional(),
});

export const createAttendanceSchema = z.object({
    teachingAssignmentId: z.string().uuid({
        message: "ID penugasan mengajar tidak valid",
    }),
    records: z.array(
        z.object({
            studentEnrollmentId: z.string().uuid({
                message: "ID pendaftaran siswa tidak valid",
            }),
            status: z.nativeEnum(AttendanceStatus),
            notes: z.string().trim().max(500).optional(),
        })
    ).min(1, "Minimal harus ada satu data presensi"),
});

export const updateAttendanceSchema = z.object({
    records: z.array(
        z.object({
            studentEnrollmentId: z.string().uuid(),
            status: z.nativeEnum(AttendanceStatus),
            notes: z.string().trim().max(500).optional(),
        })
    ).min(1),
});

export const attendanceHistoryQuerySchema = z.object({
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    academicYearId: z.string().uuid().optional(),
    classGroupId: z.string().uuid().optional(),
    teacherId: z.string().uuid().optional(),
    subjectId: z.string().uuid().optional(),
});

export const attendanceSummaryQuerySchema = z.object({
    academicYearId: z.string().uuid().optional(),
    classGroupId: z.string().uuid()
});

export type AttendanceQueryInput = z.infer<typeof attendanceQuerySchema>;
export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;
export type UpdateAttendanceInput = z.infer<typeof updateAttendanceSchema>;
export type TeachingAssignmentParamInput = z.infer<typeof teachingAssignmentParamSchema>;
export type AttendanceHistoryQueryInput = z.infer<typeof attendanceHistoryQuerySchema>;
export type AttendanceSummaryQueryInput = z.infer<typeof attendanceSummaryQuerySchema>;