import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export const findMany = (skip: number, take: number, where: Prisma.RoomWhereInput) => {
    return prisma.room.findMany({
        where,
        skip,
        take,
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