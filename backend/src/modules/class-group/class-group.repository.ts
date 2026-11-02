import { prisma } from "../../lib/prisma";
import { CreateClassGroupInput, UpdateClassGroupInput } from "./class-group.validation";

export const create = (academicYearId: string, data: CreateClassGroupInput) => {
    return prisma.classGroup.create({
        data: {
            academicYearId,
            ...data,
        },
        include: {
            academicYear: true,
            homeroomTeacher: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
};

export const findAll = (academicYearId: string) => {
    return prisma.classGroup.findMany({
        where: { academicYearId },
        include: {
            homeroomTeacher: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
            academicYear: true,
            _count: {
                select: {
                    enrollments: true,
                },
            },
        },
        orderBy: [
            { gradeLevel: "asc" },
            { name: "asc" },
        ],
    });
};

export const findById = (id: string) => {
    return prisma.classGroup.findUnique({
        where: { id },
        include: {
            academicYear: true,
            homeroomTeacher: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    enrollments: true,
                    teachingAssignments: true,
                },
            },
        },
    });
};

export const findByName = (academicYearId: string, name: string) => {
    return prisma.classGroup.findUnique({
        where: {
            academicYearId_name: {
                academicYearId,
                name,
            },
        },
    });
};

export const findTeacherById = (id: string) => {
    return prisma.teacher.findUnique({
        where: { id },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    isActive: true,
                    role: true,
                },
            },
        },
    });
};

export const update = (id: string, data: UpdateClassGroupInput) => {
    return prisma.classGroup.update({
        where: { id },
        data,
        include: {
            academicYear: true,
            homeroomTeacher: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
};