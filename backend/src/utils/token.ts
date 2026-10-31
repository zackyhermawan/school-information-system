import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";

export interface AccessTokenPayload {
  sub: string;
  role: string;
}

export const generateAccessToken = (userId: string, role: string): string => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is not configured");
    }

    return jwt.sign(
        { sub: userId, role },
        secret,
        { expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || "15m") as any},
    );
};

export const generateRefreshToken = (): string => {
    return randomBytes(64).toString("hex");
};

export const hashToken = (token: string): string => {
    return createHash("sha256").update(token).digest("hex");
};

export const verifyAccessToken = (token: string) => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is not configured");
    }

    return jwt.verify(token, secret);
};
