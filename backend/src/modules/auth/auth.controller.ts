import { RequestHandler } from "express";
import * as authService from "./auth.service";
import { changePasswordSchema, loginSchema, refreshSchema } from "./auth.validation";

export const login: RequestHandler = async (req, res, next) => {
    try {
        const validation = loginSchema.parse(req.body)
        const result = await authService.login(validation);

        return res.status(200).json({
            success: true,
            message: "Login berhasil",
            data: result,
        });
    } catch (error) {
        next(error)
    }
};

export const refresh: RequestHandler = async (req, res, next) => {
    try {
        const validation = refreshSchema.parse(req.body)
        const result = await authService.refresh(validation.refreshToken);

        return res.status(200).json({
            success: true,
            message: "Token berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error)
    }
};

export const logout: RequestHandler = async (req, res, next) => {
    try {
        const validation = refreshSchema.parse(req.body)
        await authService.logout(validation.refreshToken);

        return res.status(200).json({
            success: true,
            message: "Logout berhasil",
        });
    } catch (error) {
        next(error)
    }
};

export const changePassword: RequestHandler = async (req, res, next) => {
    try {
        const validation = changePasswordSchema.parse(req.body);

        const result = await authService.changePassword(req.user!.userId, validation);

        return res.status(200).json({
            success: true,
            message: "Password berhasil diperbarui. Silakan login kembali pada perangkat lain.",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};