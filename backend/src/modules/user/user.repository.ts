import { prisma } from "../../lib/prisma";
import { Prisma, UserRole } from "@prisma/client";
import { CreateTeacherInput, CreateStudentInput, CreateParentInput, UpdateUserInput, UpdateTeacherProfileInput, UpdateStudentProfileInput, UpdateParentProfileInput, CreateParentStudentInput, UpdateParentStudentInput, ImportStudentRow } from "./user.validation";

type Transaction = Prisma.TransactionClient;

export const findByEmail = (email?: string) => {
    return prisma.user.findUnique({
        where: { email },
    });
};

export const findByUsername = (username: string) => {
    return prisma.user.findUnique({
        where: { username },
    });
};

export const createPrincipal = (data: CreateTeacherInput, passwordHash: string) => {
    return prisma.user.create({
        data: {
            name: data.name,
            username: data.username,
            email: data.email,
            passwordHash,
            role: UserRole.PRINCIPAL,
            teacher: {
                create: {
                    academicDegree: data.academicDegree,
                    phone: data.phone,
                    address: data.address,
                },
            }
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
        },
    });
};

export const createTeacher = (data: CreateTeacherInput, passwordHash: string) => {
    return prisma.user.create({
        data: {
            name: data.name,
            username: data.username,
            email: data.email,
            passwordHash,
            role: UserRole.TEACHER,
            teacher: {
                create: {
                    academicDegree: data.academicDegree,
                    phone: data.phone,
                    address: data.address,
                },
            },
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            teacher: true,
        },
    });
};

export const createStudent = (data: CreateStudentInput, passwordHash: string) => {
    return prisma.user.create({
        data: {
            name: data.name,
            username: data.username,
            email: data.email,
            passwordHash,
            role: UserRole.STUDENT,
            student: {
                create: {
                    birthDate: data.birthDate,
                    address: data.address,
                },
            },
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            student: true,
        },
    });
};

export const createParent = (data: CreateParentInput, passwordHash: string) => {
    return prisma.user.create({
        data: {
            name: data.name,
            username: data.username,
            email: data.email,
            passwordHash,
            role: UserRole.PARENT,
            parent: {
                create: {
                    phone: data.phone,
                    address: data.address,
                },
            },
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            parent: true,
        },
    });
};

export const findStudentByNisn = (tx: Transaction, nisn: string) => {
    return tx.user.findUnique({
        where: { username: nisn },
        include: { student: true },
    });
};

export const findParentsByName = (tx: Transaction, name: string) => {
    return tx.parent.findMany({
        where: {
            user: {
                name: {
                    equals: name,
                    mode: 'insensitive',
                },
                role: UserRole.PARENT,
            },
        },
        include: { user: true },
    });
};

export const findUsernameInTransaction = (tx: Transaction, username: string) => {
    return tx.user.findUnique({
        where: { username },
    });
};

export const upsertStudentFromImport = async (
    tx: Transaction, 
    data: ImportStudentRow, 
    studentPasswordHash: string
) => {
    // Upsert User Siswa berdasarkan username (NISN)
    const user = await tx.user.upsert({
        where: { username: data.nisn },
        update: {
            name: data.studentName,
            updatedAt: new Date(),
        },
        create: {
            name: data.studentName,
            username: data.nisn,
            passwordHash: studentPasswordHash,
            role: UserRole.STUDENT,
            mustChangePassword: true,
            student: {
                create: {
                    birthDate: data.birthDate,
                    address: data.studentAddress ?? null,
                },
            },
        },
        include: {
            student: true,
        },
    });

    if (user.student) {
        await tx.student.update({
            where: { id: user.student.id },
            data: {
                birthDate: data.birthDate,
                address: data.studentAddress ?? null,
            },
        });
    }

    return user;
};

export const upsertParentFromImport = async (
    tx: Transaction, 
    data: ImportStudentRow, 
    parentPasswordHash: string, 
    phone: string
) => {
    const existingUser = await tx.user.findFirst({
        where: {
            name: {
                equals: data.parentName.trim(),
                mode: 'insensitive',
            },
            role: UserRole.PARENT,
        },
        include: { parent: true },
    });

    if (existingUser && existingUser.parent) {
        await tx.parent.update({
            where: { id: existingUser.parent.id },
            data: {
                phone: data.parentPhone ?? null,
                address: data.parentAddress ?? null,
            },
        });

        return existingUser;
    }

    const parentUsername = `ortu_${data.nisn}`;

    const user = await tx.user.create({
        data: {
            name: data.parentName.trim(),
            username: parentUsername,
            passwordHash: parentPasswordHash,
            role: UserRole.PARENT,
            mustChangePassword: true,
            parent: {
                create: {
                    phone,
                    address: data.parentAddress ?? null,
                },
            },
        },
        include: {
            parent: true,
        },
    });

    return user;
};

export const createParentStudentFromImport = (tx: Transaction, parentId: string, studentId: string, data: ImportStudentRow) => {
    return tx.parentStudent.create({
        data: {
            parentId,
            studentId,
            relationship: data.relationship,
            isPrimary: data.isPrimary,
        },
    });
};

export const findAll = (filters: { role?: UserRole; search?: string }) => {
    return prisma.user.findMany({
        where: {
            ...(filters.role && { role: filters.role }),
            ...(filters.search && {
                OR: [
                    {
                        name: {
                            contains: filters.search,
                            mode: "insensitive",
                        },
                    },
                    {
                        username: {
                            contains: filters.search,
                            mode: "insensitive",
                        },
                    },
                    {
                        email: {
                            contains: filters.search,
                            mode: "insensitive",
                        },
                    },
                ],
            }),
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            mustChangePassword: true,
            createdAt: true,
            teacher: true,
            student: true,
            parent: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const findById = (id: string) => {
    return prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            teacher: true,
            student: true,
            parent: true,
        },
    });
};

export const update = (id: string, data: UpdateUserInput) => {
    return prisma.user.update({
        where: { id },
        data,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            updatedAt: true,
        },
    });
};

export const updateStatus = (id: string, isActive: boolean) => {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
            where: { id },
            data: { isActive },
            select: {
                id: true,
                name: true,
                username: true,
                email: true,
                role: true,
                isActive: true,
                updatedAt: true,
            },
        });

        if (!isActive) {
            await tx.refreshToken.updateMany({
                where: {
                    userId: id,
                    revokedAt: null,
                },
                data: {
                    revokedAt: new Date(),
                },
            });
        }

        return user;
    });
};

export const resetPassword = (id: string, passwordHash: string) => {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
            where: { id },
            data: {
                passwordHash,
                mustChangePassword: true,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                mustChangePassword: true,
                updatedAt: true,
            },
        });

        await tx.refreshToken.updateMany({
            where: {
                userId: id,
                revokedAt: null,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        return user;
    });
};

export const updateTeacherProfile = (userId: string, data: UpdateTeacherProfileInput) => {
    return prisma.teacher.update({
        where: { userId },
        data,
    });
};

export const updateStudentProfile = (userId: string, data: UpdateStudentProfileInput) => {
    return prisma.student.update({
        where: { userId },
        data,
    });
};

export const updateParentProfile = (userId: string, data: UpdateParentProfileInput) => {
    return prisma.parent.update({
        where: { userId },
        data,
    });
};

export const findParentStudent = (parentId: string, studentId: string) => {
    return prisma.parentStudent.findUnique({
        where: {
            parentId_studentId: {
                parentId,
                studentId,
            },
        },
    });
};

export const createParentStudent = (parentId: string, studentId: string, data: CreateParentStudentInput) => {
    return prisma.$transaction(async (tx) => {
        if (data.isPrimary === true) {
            await tx.parentStudent.updateMany({
                where: {
                    studentId,
                    isPrimary: true,
                },
                data: {
                    isPrimary: false,
                },
            });
        }

        return tx.parentStudent.create({
            data: {
                parentId,
                studentId,
                relationship: data.relationship,
                isPrimary: data.isPrimary,
            },
            include: {
                parent: {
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
                student: {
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
    });
};

export const updateParentStudent = (parentId: string, studentId: string, data: UpdateParentStudentInput) => {
    return prisma.$transaction(async (tx) => {
        if (data.isPrimary === true) {
            await tx.parentStudent.updateMany({
                where: {
                    studentId,
                    isPrimary: true,
                },
                data: {
                    isPrimary: false,
                },
            });
        }

        return tx.parentStudent.update({
            where: {
                parentId_studentId: {
                    parentId,
                    studentId,
                },
            },
            data,
            include: {
                parent: {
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
                student: {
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
    });
};

export const deleteParentStudent = (parentId: string, studentId: string) => {
    return prisma.parentStudent.delete({
        where: {
            parentId_studentId: {
                parentId,
                studentId,
            },
        },
    });
};

export const findChildrenByParentId = (parentId: string) => {
    return prisma.parentStudent.findMany({
        where: { parentId },
        include: {
            student: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            isActive: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const findGuardiansByStudentId = (studentId: string) => {
    return prisma.parentStudent.findMany({
        where: { studentId },
        include: {
            parent: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            isActive: true,
                        },
                    },
                },
            },
        },
        orderBy: [
            { isPrimary: "desc" },
            { createdAt: "asc" },
        ],
    });
};