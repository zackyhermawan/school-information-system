import { RequestHandler } from "express";
import { AppError } from "../utils/app-error";
import { findAccountSecurityStatus } from "../modules/auth/auth.repository";

export const requirePasswordChanged: RequestHandler = async (req, res, next) => {
    try {
        if (!req.user?.userId) {
            throw new AppError(401, "Autentikasi diperlukan");
        }

        const user = await findAccountSecurityStatus(req.user.userId);

        if (!user) {
            throw new AppError(401, "Pengguna tidak ditemukan");
        }

        if (!user.isActive) {
            throw new AppError(403, "Akun sudah tidak aktif");
        }

        if (user.mustChangePassword) {
            throw new AppError(403, "Anda wajib mengganti password sebelum menggunakan aplikasi");
        }

        next();
    } catch (error) {
        next(error);
    }
};