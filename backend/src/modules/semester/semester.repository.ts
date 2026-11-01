import { SemesterType } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { CreateSemesterInput, UpdateSemesterInput } from "./semester.validation";

export const create = (academicYearId: string, data: CreateSemesterInput) => {
    return prisma.semester.create({
        data: {
            academicYearId,
            ...data
        }
    });
};

export const findAll = (academicYearId: string) => {
    return prisma.semester.findMany({
        where: { academicYearId },
        orderBy: { type: "asc" },
        include: {
            
        }
    });
};

export const findById = (id: string) => {
    return prisma.semester.findUnique({
        where: { id },
        include: {
            academicYear: true,
        },
    });
};

export const findByType = (academicYearId: string, type: SemesterType) => {
    return prisma.semester.findUnique({
        where: {
            academicYearId_type: {
                academicYearId,
                type,
            },
        },
    });
};

export const update = (id: string, data: UpdateSemesterInput) => {
    return prisma.semester.update({
        where: { id },
        data,
    });
};

export const activate = (id: string) => {
    return prisma.$transaction(async (tx) => {
        await tx.semester.updateMany({
            where: { isActive: true },
            data: { isActive: false },
        });

        return tx.semester.update({
            where: { id },
            data: { isActive: true },
        });
    });
};