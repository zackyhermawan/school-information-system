import { z } from "zod";

export const idParamsSchema = z.object({
    id: z.string().uuid({ message: "ID mata pelajaran tidak valid" }),
});

export const teacherSubjectsQuerySchema = z.object({
  academicYearId: z.string().uuid('ID tahun ajaran tidak valid').optional(),
});

export const createSubjectSchema = z.object({
    code: z.string().trim().min(1, "Kode mata pelajaran wajib diisi"),
    name: z.string().trim().min(1, "Nama mata pelajaran wajib diisi"),
    description: z.string().trim().optional(),
});

export const updateSubjectSchema = z.object({
    code: z.string().trim().min(1, "Kode mata pelajaran wajib diisi").optional(),
    name: z.string().trim().min(1, "Nama mata pelajaran wajib diisi").optional(),
    description: z.string().trim().nullable().optional(),
})

export const subjectQuerySchema = z.object({
    search: z.string().trim().optional(),
    isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional()
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
export type SubjectQueryInput = z.infer<typeof subjectQuerySchema>;