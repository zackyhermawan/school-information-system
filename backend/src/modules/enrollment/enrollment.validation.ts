import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid({ message: "ID enrollment tidak valid" }),
});

export const academicYearIdSchema = z.object({
    academicYearId: z.string().uuid({ message: "ID tahun ajaran tidak valid" }),
});

export const classGroupIdSchema = z.object({
    classGroupId: z.string().uuid({ message: "ID Kelas tidak valid" }),
}); 

export const createEnrollmentSchema = z.object({
    studentId: z.string().uuid({ message: "ID siswa tidak valid" }),
    classGroupId: z.string().uuid({ message: "ID kelas tidak valid" }),
});

export const bulkEnrollmentSchema = z.object({
    classGroupId: z.string().uuid({ message: "ID kelas tidak valid" }),
    studentIds: z.array(z.string().uuid({ message: "Setiap ID siswa tidak valid" })).min(1, "Minimal harus ada 1 siswa yang didaftarkan"),
});

export const transferEnrollmentSchema = z.object({
    newClassGroupId: z.string().uuid({ message: "ID kelas tidak valid" }),
});

export const enrollmentQuerySchema = z.object({
  classGroupId: z.string().uuid().optional(),
  academicYearId: z.string().uuid().optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const findUnassignedStudentsQuerySchema = z.object({
  search: z.string().trim().optional(),
})

export type CreateEnrollmentInput = z.infer<typeof createEnrollmentSchema>;
export type BulkEnrollmentInput = z.infer<typeof bulkEnrollmentSchema>;
export type TransferEnrollmentInput = z.infer<typeof transferEnrollmentSchema>;
export type EnrollmentQueryInput = z.infer<typeof enrollmentQuerySchema>;
export type UnassignedStudentQueryInput = z.infer<typeof findUnassignedStudentsQuerySchema>