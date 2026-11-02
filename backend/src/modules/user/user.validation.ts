import { GuardianRelationship, UserRole } from "@prisma/client";
import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID pengguna tidak valid"),
});

export const parentIdSchema = z.object({
    parentId: z.string().uuid("ID orang tua tidak valid"),
})

export const studentIdSchema = z.object({
    studentId: z.string().uuid("ID siswa tidak valid"),
})

// User
const baseUserSchema = z.object({
    name: z.string().trim().min(1, "Nama wajib diisi"),
    username: z.string().trim().min(1, "Username wajib diisi"),
    email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid").optional(),
    password: z.string().min(1, "Password wajib diisi").min(8, "Password minimal 8 karakter"),
});

export const createTeacherSchema = baseUserSchema.extend({
    academicDegree: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    address: z.string().trim().optional(),
});

export const createStudentSchema = baseUserSchema.extend({
    birthDate: z.coerce.date({error: "Format tanggal lahir tidak valid"}).optional(),
    address: z.string().trim().optional(),
});

export const createParentSchema = baseUserSchema.extend({
    phone: z.string().trim().optional(),
    address: z.string().trim().optional(),
});

export const updateUserSchema = z.object({
    name: z.string().trim().min(1, "Nama tidak boleh kosong").optional(),
    email: z.string().trim().min(1, "Email tidak boleh kosong").email("Format email tidak valid").optional(),
})

export const updateUserStatusSchema = z.object({
    isActive: z.boolean(),
});

export const userQuerySchema = z.object({
    role: z.enum(UserRole).optional(),
    search: z.string().trim().optional(),
});

// Profile
export const updateTeacherProfileSchema = z.object({
    academicDegree: z.string().trim().optional(),
    phone: z.string().trim().min(1).nullable().optional(),
    address: z.string().trim().min(1).nullable().optional(),
})

export const updateStudentProfileSchema = z.object({
    birthDate: z.coerce.date().nullable().optional(),
    address: z.string().trim().min(1).nullable().optional(),
})

export const updateParentProfileSchema = z.object({
    phone: z.string().trim().min(1).nullable().optional(),
    address: z.string().trim().min(1).nullable().optional(),
})

// Parent - Student relationship
export const createParentStudentSchema = z.object({
    relationship: z.enum(GuardianRelationship),
    isPrimary: z.boolean().default(false),
});

export const updateParentStudentSchema = z.object({
    relationship: z.enum(GuardianRelationship).optional(),
    isPrimary: z.boolean().optional(),
})

export const importStudentRowSchema = z.object({
    nisn: z.coerce.string().trim().min(1, "NISN wajib diisi"),

    studentName: z.string().trim().min(1, "Nama siswa wajib diisi"),

    birthDate: z.preprocess(
        value => value === null || value === "" ? undefined : value,
        z.coerce.date({
            error: "Tanggal lahir tidak valid",
        }),
    ),

    studentAddress: z.string().trim().nullable().optional(),

    parentName: z.string().trim().min(1, "Nama orang tua wajib diisi"),

    parentPhone: z.coerce.string().trim().min(1, "Nomor telepon orang tua wajib diisi").optional(),

    parentAddress: z.coerce.string().trim().nullable().optional(),

    relationship: z.enum(GuardianRelationship),

    isPrimary: z.boolean().default(false),
});

// User
export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type CreateParentInput = z.infer<typeof createParentSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

// Profile
export type UpdateTeacherProfileInput = z.infer<typeof updateTeacherProfileSchema>;
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;
export type UpdateParentProfileInput = z.infer<typeof updateParentProfileSchema>;

// Parent - Student relationship
export type CreateParentStudentInput = z.infer<typeof createParentStudentSchema>;
export type UpdateParentStudentInput = z.infer<typeof updateParentStudentSchema>;

export const importStudentsSchema = z.array(importStudentRowSchema).min(1, "Data siswa tidak boleh kosong");
export type ImportStudentRow = z.infer<typeof importStudentRowSchema>;