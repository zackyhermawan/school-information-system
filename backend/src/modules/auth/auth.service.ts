import bcrypt from "bcryptjs";
import { createRefreshToken, findRefreshToken, findUserPassword, revokeRefreshToken, updatePassword } from "./auth.repository";
import { generateAccessToken, generateRefreshToken, hashToken } from "../../utils/token";
import { AppError } from "../../utils/app-error";
import { ChangePasswordInput, LoginInput } from "./auth.validation";
import { findByUsername } from "../user/user.repository";

const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || 7);

const getExpiryDate = (): Date => {
  return new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
};

export const login = async (input: LoginInput) => {
    const user = await findByUsername(input.username);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if(!user.isActive) {
        throw new AppError(403, "Akun sudah tidak aktif")
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);

    if (!passwordValid) {
        throw new AppError(401, "Email atau password salah");
    }

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken();

    await createRefreshToken(user.id, hashToken(refreshToken), getExpiryDate());

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const refresh = async (token: string) => {
    const oldTokenHash = hashToken(token);
    const storedToken = await findRefreshToken(oldTokenHash);

    if (!storedToken) {
        throw new AppError(401, "Token tidak ditemukan atau sudah dihapus")
    }

    if (storedToken.revokedAt) {
        throw new AppError(401, "Sesi anda telah berakhir")
    }

    if (storedToken.expiresAt <= new Date()) {
        throw new AppError(401, "Sesi Anda telah kedaluwarsa. Silakan login kembali")
    }

    if (!storedToken.user.isActive) {
        throw new AppError(403, "Akun Anda sudah tidak aktif. Silakan hubungi administrator")
    }

    const newRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashToken(newRefreshToken);

    const accessToken = generateAccessToken(storedToken.user.id, storedToken.user.role);

    await revokeRefreshToken(oldTokenHash);

    await createRefreshToken(storedToken.user.id, newRefreshTokenHash, getExpiryDate());

    return {
        accessToken,
        refreshToken: newRefreshToken,
    };
};

export const logout = async (token: string) => {
    await revokeRefreshToken(hashToken(token));
};

export const changePassword = async (userId: string, input: ChangePasswordInput) => {
    const user = await findUserPassword(userId);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (!user.isActive) {
        throw new AppError(403, "Akun sudah tidak aktif");
    }

    const passwordValid = await bcrypt.compare(input.currentPassword, user.passwordHash);

    if (!passwordValid) {
        throw new AppError(401, "Password lama tidak sesuai");
    }

    const isSamePassword = await bcrypt.compare(input.newPassword, user.passwordHash);

    if (isSamePassword) {
        throw new AppError(400, "Password baru tidak boleh sama dengan password lama");
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 12);

    const updatedUser = await updatePassword(userId, passwordHash);

    return updatedUser;
};
