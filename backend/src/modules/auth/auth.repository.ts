import { prisma } from "../../lib/prisma";

export const createRefreshToken = (userId: string, tokenHash: string, expiresAt: Date) => {
    return prisma.refreshToken.create({
        data: {
            userId,
            tokenHash,
            expiresAt,
        },
    });
};

export const findRefreshToken = (tokenHash: string) => {
    return prisma.refreshToken.findUnique({
        where: { tokenHash },
        include: { user: true },
    });
};

export const revokeRefreshToken = (tokenHash: string) => {
    return prisma.refreshToken.updateMany({
        where: {
            tokenHash,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });
};

export const revokeAllUserRefreshTokens = (userId: string) => {
    return prisma.refreshToken.updateMany({
        where: {
            userId,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });
};

export const findUserPassword = (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            passwordHash: true,
            isActive: true,
        },
    });
};

export const updatePassword = (userId: string, passwordHash: string) => {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
            where: { id: userId },
            data: {
                passwordHash,
                mustChangePassword: false,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                mustChangePassword: true,
            },
        });

        await tx.refreshToken.updateMany({
            where: {
                userId,
                revokedAt: null,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        return user;
    });
};

export const findAccountSecurityStatus = (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            isActive: true,
            mustChangePassword: true,
        },
    });
};