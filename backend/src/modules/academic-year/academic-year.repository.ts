import { prisma } from "../../lib/prisma";
import { CreateAcademicYearInput, UpdateAcademicYearInput } from "./academic-year.validation";

export const create = (data: CreateAcademicYearInput) => {
    return prisma.academicYear.create({
        data,
    });
};

export const findAll = () => {
    return prisma.academicYear.findMany({
        include: {
            semesters: {
                orderBy: {
                    type: "asc",
                },
            },
        },
        orderBy: {
            startDate: "desc",
        },
    });
};

export const findById = (id: string) => {
    return prisma.academicYear.findUnique({
        where: { id },
        include: {
            semesters: {
                orderBy: {
                    type: "asc",
                },
            },
        },
    });
};

export const findByName = (name: string) => {
    return prisma.academicYear.findUnique({
        where: { name },
    });
};

export const update = (id: string, data: UpdateAcademicYearInput) => {
    return prisma.academicYear.update({
        where: { id },
        data,
    });
};

export const activate = (id: string) => {
    return prisma.$transaction(async (tx) => {
        await tx.academicYear.updateMany({
            where: { isActive: true },
            data: { isActive: false },
        });

        await tx.semester.updateMany({
            where: { isActive: true },
            data: { isActive: false },
        });

        return tx.academicYear.update({
            where: { id },
            data: { isActive: true },
        });
    });
};
