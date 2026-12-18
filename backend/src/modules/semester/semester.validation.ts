import { SemesterType } from "@prisma/client";
import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID semester tidak valid"),
});

export const academicYearIdSchema = z.object({
    academicYearId: z.string().uuid("ID tahun ajaran tidak valid"),
});

export const createSemesterSchema = z.object({
    academicYearId: z.string().uuid("ID tahun ajaran tidak valid"),
    type: z.enum(SemesterType, {error: "Tipe semester harus Ganjil atau Genap"}),
    name: z.string().trim().min(1, "Nama semester wajib diisi"),
    startDate: z.coerce.date({error: "Format tanggal mulai tidak valid"}),
    endDate: z.coerce.date({error: "Format tanggal selesai tidak valid"}),
})

export const updateSemesterSchema = z.object({
    academicYearId: z.string().uuid("ID tahun ajaran tidak valid").optional(),
    name: z.string().trim().min(1, { message: "Nama semester tidak boleh kosong" }).optional(),
    startDate: z.coerce.date({error: "Format tanggal mulai tidak valid"}).optional(),
    endDate: z.coerce.date({error: "Format tanggal selesai tidak valid"}).optional(),
})

export type CreateSemesterInput = z.infer<typeof createSemesterSchema>;
export type UpdateSemesterInput = z.infer<typeof updateSemesterSchema>;