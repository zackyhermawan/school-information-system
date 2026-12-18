import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid({ message: "ID penugasan tidak valid" })
})

export const classGroupIdParamSchema = z.object({
    classGroupId: z.string().uuid({ message: "ID kelas tidak valid" })
})

export const createTeachingAssignmentSchema = z.object({
    teacherId: z.string().uuid({ message: "ID guru tidak valid" }),
    subjectId: z.string().uuid({ message: "ID mata pelajaran tidak valid" }),
    classGroupId: z.string().uuid({ message: "ID kelas tidak valid" }),
});

export const updateTeachingAssignmentSchema = createTeachingAssignmentSchema.partial()

export const teachingAssignmentQuerySchema = z.object({
    teacherId: z.string().uuid().optional(),
    subjectId: z.string().uuid().optional(),
    classGroupId: z.string().uuid().optional(),
    academicYearId: z.string().uuid().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
});

export type CreateTeachingAssignmentInput = z.infer<typeof createTeachingAssignmentSchema>;
export type UpdateTeachingAssignmentInput = z.infer<typeof updateTeachingAssignmentSchema>;
export type TeachingAssignmentQueryInput = z.infer<typeof teachingAssignmentQuerySchema>;