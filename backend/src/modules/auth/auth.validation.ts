import { z } from "zod";

export const loginSchema = z.object({
    username: z.string().min(1, { message: "Username tidak boleh kosong" }),
    password: z.string().min(1, { message: "Password tidak boleh kosong" }),
});

export const refreshSchema = z.object({
    refreshToken: z.string().min(1, { message: "Refresh token tidak boleh kosong" }),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Password lama wajib diisi"),
    newPassword: z.string().min(1, "Password tidak boleh kosong").min(8, "Password baru minimal 8 karakter"),
})

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
