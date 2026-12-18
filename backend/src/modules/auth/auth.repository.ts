import { prisma } from "../../lib/prisma";


export const createRefreshToken = (userId: string, familyId: string, tokenHash: string, expiresAt: Date) => {
    return prisma.refreshToken.create({
        data: {
            userId,
            familyId,
            tokenHash,
            expiresAt,
        },
    });
};

export const revokeRefreshTokenFamily = (familyId: string) => {
    return prisma.refreshToken.updateMany({
        where: {
            familyId,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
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

export const rotateRefreshToken = (oldTokenHash: string, userId: string, familyId: string, newTokenHash: string, expiresAt: Date) => {
    return prisma.$transaction(async (tx) => {
        const now = new Date();

        const revokedToken = await tx.refreshToken.updateMany({
            where: {
                tokenHash: oldTokenHash,
                userId,
                familyId,
                revokedAt: null,
                expiresAt: {
                    gt: now,
                },
            },
            data: {
                revokedAt: now,
            },
        });

        if (revokedToken.count !== 1) {
            return false;
        }

        await tx.refreshToken.create({
            data: {
                userId,
                familyId,
                tokenHash: newTokenHash,
                expiresAt,
            },
        });

        return true;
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