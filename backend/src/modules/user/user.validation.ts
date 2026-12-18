import { GuardianRelationship, UserRole } from "@prisma/client";
import { optional, z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID pengguna tidak valid"),
});

export const parentIdSchema = z.object({
    parentId: z.string().uuid("ID orang tua tidak valid"),
})

export const studentIdSchema = z.object({
    studentId: z.string().uuid("ID siswa tidak valid"),
})

export const parentStudentId = z.object({
    parentStudentId: z.string().uuid("ID orang tua tidak valid"),
})

// User
export const createTeacherSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi"),
    username: z.string().min(1, "Username wajib diisi"),
    birthDate: z.coerce.date({error: "Tanggal lahir tidak valid"}).optional(),
    academicDegree: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
});

export const createStudentSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi"),
    username: z.string().min(1, "Username wajib diisi"),
    birthDate: z.coerce.date({error: "Tanggal lahir tidak valid"}).optional(),
    address: z.string().optional(),
});

export const createParentSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi"),
    username: z.string().min(1, "Username wajib diisi"),
    phone: z.string().trim().optional(),
    address: z.string().trim().optional(),
});

export const updateTeacherSchema = createTeacherSchema.partial()
export const updateStudentSchema = createStudentSchema.partial()
export const updateParentchema = createParentSchema.partial()

export const updateEmailSchema = z.object({
    email: z.string().trim().min(1, "Email tidak boleh kosong").email("Format email tidak valid").optional(),
})

export const updateUserStatusSchema = z.object({
    isActive: z.boolean(),
});

export const userQuerySchema = z.object({
    search: z.string().trim().optional(),
    isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
})

export const userDropdownQuerySchema = z.object({
    search: z.string().trim().optional()
})

export const importStudentRowSchema = z.object({
    nisn: z.coerce.string().trim().min(1, "NISN wajib diisi"),
    studentName: z.string().trim().min(1, "Nama siswa wajib diisi"),
    birthDate: z.preprocess(value => value === null || value === "" ? undefined : value,
        z.coerce.date({
            error: "Tanggal lahir tidak valid",
        }),
    ),
    studentAddress: z.string().trim().nullable().optional(),
    parentName: z.string().trim().min(1, "Nama orang tua wajib diisi"),
    parentPhone: z.coerce.string().trim().min(1, "Nomor telepon orang tua wajib diisi"),
    parentAddress: z.coerce.string().trim().nullable().optional(),
    relationship: z.enum(GuardianRelationship),
    isPrimary: z.boolean().default(false),
});

// Profile
export const updateTeacherProfileSchema = z.object({
    academicDegree: z.string().trim().optional(),
    phone: z.string().trim().min(1).nullable().optional(),
    address: z.string().trim().min(1).nullable().optional(),
})

export const updateStudentProfileSchema = z.object({
    address: z.string().trim().min(1).nullable().optional(),
})

export const updateParentProfileSchema = z.object({
    phone: z.string().trim().min(1).nullable().optional(),
    address: z.string().trim().min(1).nullable().optional(),
})

// Parent - Student relationship
export const createParentStudentSchema = z.object({
    parentId: z.string().uuid("ID orang tua tidak valid"),
    studentId: z.string().uuid("ID siswa tidak valid"),
    relationship: z.enum(GuardianRelationship),
    isPrimary: z.boolean().default(false),
});

export const updateParentStudentSchema = createParentStudentSchema.partial()

// User
export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type CreateParentInput = z.infer<typeof createParentSchema>;
export type UpdateTeacherInput = z.infer<typeof updateTeacherSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type UpdateParentInput = z.infer<typeof updateParentchema>;
export type UpdateEmailInput = z.infer<typeof updateEmailSchema>;
export const importStudentsSchema = z.array(importStudentRowSchema).min(1, "Data siswa tidak boleh kosong");
export type ImportStudentRow = z.infer<typeof importStudentRowSchema>;
export type UserQueryInput = z.infer<typeof userQuerySchema>;
export type UserDropdownQueryInput = z.infer<typeof userDropdownQuerySchema>;

// Profile
export type UpdateTeacherProfileInput = z.infer<typeof updateTeacherProfileSchema>;
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;
export type UpdateParentProfileInput = z.infer<typeof updateParentProfileSchema>;

// Parent - Student relationship
export type CreateParentStudentInput = z.infer<typeof createParentStudentSchema>;
export type UpdateParentStudentInput = z.infer<typeof updateParentStudentSchema>;
