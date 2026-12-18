import z from "zod";

export const assignmentIdSchema = z.object({
    assignmentId: z.string().uuid('ID tugas tidak valid')
})

export const upsertSubmissionSchema = z.object({
    assignmentId: z.string().uuid("ID pendaftaran siswa tidak valid")
});

export type UpsertSubmissionInput = z.infer<typeof upsertSubmissionSchema>;