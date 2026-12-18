import { AssignmentStatus } from '@prisma/client';
import { z } from 'zod';

export const AssignmentStatusSchema = z.enum(AssignmentStatus);

export const idSchema = z.object({
    id: z.string().uuid("ID tugas tidak valid")
})

export const idAttachmentSchema = z.object({
    attachmentId: z.string().uuid('ID lampiran tidak valid'),
});

export const idAssignmentSchema = z.object({
    assignmentId: z.string().uuid('ID tugas tidak valid'),
});

export const idTeachingAssignmentSchema = z.object({
    teachingAssignmentId: z.string().uuid('ID penugasan guru tidak valid'),
});

export const idStudentSchema = z.object({
    studentId: z.string().uuid('ID siswa tidak valid'),
});

export const createAssignmentSchema = z.object({
    teachingAssignmentId: z.string().uuid('ID penugasan mengajar tidak valid'),
    title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(150),
    description: z.string().trim().max(2000).optional().nullable(),
    deadline: z.coerce.date({error: "Format tanggal mulai tidak valid"}),
    status: AssignmentStatusSchema.optional().default('DRAFT'),
    allowedFileTypes: z.array(z.string().trim().min(1)).min(1, 'Minimal pilih 1 tipe file yang diizinkan'),
    maxFileSize: z.number().int().positive('Maksimal ukuran file harus lebih dari 0'),
    maxFiles: z.number().int().min(1, 'Minimal 1 file').max(20, 'Maksimal 20 file'),
});

export const updateAssignmentSchema = z.object({
    title: z.string().trim().min(3).max(150).optional(),
    description: z.string().trim().max(2000).optional().nullable(),
    deadline: z.coerce.date().optional(),
    allowedFileTypes: z.array(z.string().trim().min(1)).min(1).optional(),
    maxFileSize: z.number().int().positive().optional(),
    maxFiles: z.number().int().min(1).max(20).optional(),
});

export const updateStatusAssignmentSchema = z.object({
    status: z.enum(AssignmentStatus)
})

export const assignmentQuerySchema = z.object({
    classGroupId: z.string().optional(),
    subjectId: z.string().optional()
}) 

export const uploadAssignmentAttachmentsSchema = z.object({
    assignmentId: z.string().uuid('ID tugas tidak valid'),
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>;
export type AssignmentQueryInput = z.infer<typeof assignmentQuerySchema>;
