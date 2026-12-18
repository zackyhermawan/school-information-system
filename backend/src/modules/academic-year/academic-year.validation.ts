import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID tahun ajaran tidak valid"),
});

export const academicYearIdParamSchema = z.object({
    id: z.string().uuid("ID tahun ajaran tidak valid"),
});

export const createAcademicYearSchema = z.object({
    name: z.string({error: "Format nama tahun ajaran harus berupa teks"}).trim().min(1, "Nama tahun ajaran wajib diisi"),
    startDate: z.coerce.date({error: "Format tanggal mulai tidak valid"}),
    endDate: z.coerce.date({error: "Format tanggal selesai tidak valid"}),
})

export const AcademicYearQuerySchema = z.object({
    isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
});

export const updateAcademicYearSchema = createAcademicYearSchema.partial()

export type CreateAcademicYearInput = z.infer<typeof createAcademicYearSchema>;
export type UpdateAcademicYearInput = z.infer<typeof updateAcademicYearSchema>;
export type AcademicYearQueryInput = z.infer<typeof AcademicYearQuerySchema>;
