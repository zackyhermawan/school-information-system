import bcrypt from "bcryptjs";
import { createRefreshToken, findRefreshToken, findUserPassword, revokeRefreshToken, revokeRefreshTokenFamily, rotateRefreshToken, updatePassword } from "./auth.repository";
import { generateAccessToken, generateRefreshToken, hashToken } from "../../utils/token";
import { AppError } from "../../utils/app-error";
import { ChangePasswordInput, LoginInput } from "./auth.validation";
import { findByUsername } from "../user/user.repository";
import * as userRepository from "../user/user.repository"
import { randomUUID } from "node:crypto";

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
        throw new AppError(401, "Username atau password salah");
    }

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken();
    const familyId = randomUUID();

    await createRefreshToken(user.id, familyId, hashToken(refreshToken), getExpiryDate());

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
            mustChangePassword: user.mustChangePassword
        },
    };
};


export const refresh = async (token: string) => {
    const oldTokenHash = hashToken(token);
    const storedToken = await findRefreshToken(oldTokenHash);

    if (!storedToken) {
        throw new AppError(401, "Token tidak ditemukan atau sudah dihapus");
    }

    if (storedToken.revokedAt) {
        await revokeRefreshTokenFamily(storedToken.familyId ?? "");

        throw new AppError(401, "Penggunaan ulang refresh token terdeteksi. Silakan login kembali");
    }

    if (storedToken.expiresAt <= new Date()) {
        throw new AppError(401, "Sesi Anda telah kedaluwarsa. Silakan login kembali");
    }

    if (!storedToken.user.isActive) {
        await revokeRefreshTokenFamily(storedToken.familyId ?? "");

        throw new AppError(403, "Akun Anda sudah tidak aktif. Silakan hubungi administrator");
    }

    const newRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashToken(newRefreshToken);

    const accessToken = generateAccessToken(storedToken.user.id, storedToken.user.role);

    const isRotated = await rotateRefreshToken(oldTokenHash, storedToken.user.id, storedToken.familyId ?? "", newRefreshTokenHash, getExpiryDate());

    if (!isRotated) {
        await revokeRefreshTokenFamily(storedToken.familyId ?? "");

        throw new AppError(401, "Penggunaan ulang refresh token terdeteksi. Silakan login kembali");
    }

    return {
        accessToken,
        refreshToken: newRefreshToken,
    };
};

export const logout = async (token: string) => {
    await revokeRefreshToken(hashToken(token));
};

export const currentUser = async (userId: string) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (!user.isActive) {
        throw new AppError(403, "Akun anda sudah tidak aktif");
    }

    return {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
    }

}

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
