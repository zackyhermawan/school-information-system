import { z } from "zod";

export const idParamsSchema = z.object({
    id: z.string().uuid({ message: "ID mata pelajaran tidak valid" }),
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
    isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
export type SubjectQueryInput = z.infer<typeof subjectQuerySchema>;