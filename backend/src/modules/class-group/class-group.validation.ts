import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID kelas tidak valid"),
});

export const academicYearIdSchema = z.object({
    academicYearId: z.string().uuid("ID tahun ajaran tidak valid").optional(),
})

export const createClassGroupSchema = z.object({
    academicYearId: z.string().uuid("ID tahun ajaran tidak valid"),
    name: z.string().trim().min(1, "Nama kelas wajib diisi"),
    gradeLevel: z.number().int("Tingkat kelas harus berupa bilangan bulat").min(1, "Tingkat kelas minimal 1").max(12, "Tingkat kelas maksimal 12"),
    capacity: z.number().int("Kapasitas harus berupa bilangan bulat").positive("Kapasitas harus lebih dari 0").nullable().optional(),
    homeroomTeacherId: z.string().uuid("ID guru tidak valid").nullable().optional(),
});

export const updateClassGroupSchema = createClassGroupSchema.partial()

export const classGroupsQuerySchema = z.object({
    search: z.string().optional(),
    academicYearId: z.string().uuid("Academic Year ID harus berupa UUID yang valid").optional(),
    gradeLevel: z.string().transform((val) => Number(val)).pipe(z.number().int()).optional(), 
});

export type ClassGroupsQueryInput = z.infer<typeof classGroupsQuerySchema>;
export type CreateClassGroupInput = z.infer<typeof createClassGroupSchema>;
export type UpdateClassGroupInput = z.infer<typeof updateClassGroupSchema>;