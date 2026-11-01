import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export const findMany = (skip: number, take: number, where: Prisma.SubjectWhereInput) => {
    return prisma.subject.findMany({
        where,
        skip,
        take,
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const count = (where: Prisma.SubjectWhereInput) => {
    return prisma.subject.count({
        where,
    });
};

export const findById = (id: string) => {
    return prisma.subject.findUnique({
        where: { id },
    });
};

export const findByCode = (code: string) => {
    return prisma.subject.findUnique({
        where: { code },
    });
};

export const create = (data: Prisma.SubjectCreateInput) => {
    return prisma.subject.create({
        data,
    });
};

export const update = (id: string, data: Prisma.SubjectUpdateInput) => {
    return prisma.subject.update({
        where: { id },
        data,
    });
};

export const remove = (id: string) => {
    return prisma.subject.delete({
        where: { id },
    });
};