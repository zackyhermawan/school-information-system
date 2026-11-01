import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID tahun ajaran tidak valid"),
});

export const createAcademicYearSchema = z.object({
    name: z.string({error: "Format nama tahun ajaran harus berupa teks"}).trim().min(1, "Nama tahun ajaran wajib diisi"),
    startDate: z.coerce.date({error: "Format tanggal mulai tidak valid"}),
    endDate: z.coerce.date({error: "Format tanggal selesai tidak valid"}),
})

export const updateAcademicYearSchema = z.object({
    name: z.string({error: "Format nama tahun ajaran harus berupa teks"}).trim().min(1, "Nama tahun ajaran wajib diisi").optional(),
    startDate: z.coerce.date({error: "Format tanggal mulai tidak valid"}).optional(),
    endDate: z.coerce.date({error: "Format tanggal selesai tidak valid"}).optional(),
})

export type CreateAcademicYearInput = z.infer<typeof createAcademicYearSchema>;
export type UpdateAcademicYearInput = z.infer<typeof updateAcademicYearSchema>;
