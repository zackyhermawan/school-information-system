import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export const findMany = (where: Prisma.RoomWhereInput) => {
    return prisma.room.findMany({
        where,
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const count = (where: Prisma.RoomWhereInput) => {
    return prisma.room.count({
        where,
    });
};

export const findById = (id: string) => {
    return prisma.room.findUnique({
        where: { id },
    });
};

export const findByCode = (code: string) => {
    return prisma.room.findUnique({
        where: { code },
    });
};

export const create = (data: Prisma.RoomCreateInput) => {
    return prisma.room.create({
        data,
    });
};

export const update = (id: string, data: Prisma.RoomUpdateInput) => {
    return prisma.room.update({
        where: { id },
        data,
    });
};

export const updateStatus = (id: string) => {
    return prisma.$transaction(async (tx) => {
        const current = await tx.room.findFirstOrThrow({
            where: { id },
            select: { isActive: true },
        });

        return tx.room.update({
            where: { id },
            data: { isActive: !current.isActive },
        });
    });
};