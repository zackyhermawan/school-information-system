
import { RequestHandler } from "express";
import * as authService from "./auth.service";
import { AppError } from "../../utils/app-error";
import { changePasswordSchema, loginSchema } from "./auth.validation";

const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || 7);

const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: refreshDays * 24 * 60 * 60 * 1000,
};

export const login: RequestHandler = async (req, res, next) => {
    try {
        const validation = loginSchema.parse(req.body);
        const result = await authService.login(validation);

        res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Login berhasil",
            data: {
                accessToken: result.accessToken,
                user: result.user,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const refresh: RequestHandler = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            throw new AppError(401, "Sesi tidak ditemukan. Silakan login kembali");
        }

        const result = await authService.refresh(refreshToken);

        res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Token berhasil diperbarui",
            data: {
                accessToken: result.accessToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const logout: RequestHandler = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (refreshToken) {
            await authService.logout(refreshToken);
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
        });

        return res.status(200).json({
            success: true,
            message: "Logout berhasil",
        });
    } catch (error) {
        next(error);
    }
};

export const currentUser: RequestHandler = async (req, res, next) => {
    try {
        const user = await authService.currentUser(req.user!.userId);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil data pengguna",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const changePassword: RequestHandler = async (req, res, next) => {
    try {
        const validation = changePasswordSchema.parse(req.body);

        const result = await authService.changePassword(
            req.user!.userId,
            validation,
        );

        return res.status(200).json({
            success: true,
            message: "Password berhasil diperbarui. Silakan login kembali pada perangkat lain.",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
