import { Prisma } from "@prisma/client"
import { prisma } from "../../lib/prisma"

export const findAll = (skip: number, take: number, where: Prisma.StudentEnrollmentWhereInput) => {
    return prisma.studentEnrollment.findMany({
        skip,
        where,
        take,
        include: {
            student: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                        }
                    }
                }
            },
            classGroup: true,
        },
        orderBy: {
            enrolledAt: "desc",
        }
    })
}

export const count = (where: Prisma.StudentEnrollmentWhereInput) => {
    return prisma.studentEnrollment.count({
        where,
    });
};

export const findUnsignedStudents = async (academicYearId: string) => {
    const enrolledStudents = await prisma.studentEnrollment.findMany({
        where: {
            classGroup: {
                academicYearId: academicYearId,
            },
        },
        select: {
            studentId: true,
        },
    });

    const enrolledIds = enrolledStudents.map((e) => e.studentId);

    return prisma.student.findMany({
        where: {
            id: {
                notIn: enrolledIds.length > 0 ? enrolledIds : undefined,
            },
        },
        select: {
            id: true,
            birthDate: true,
            address: true,
            user: { 
                select: {
                    name: true,
                    username: true,
                    email: true,
                },
            },
        },
        orderBy: {
            user: {
                name: "asc",
            },
        },
    });
}
            
export const findById = (id: string) => {
    return prisma.studentEnrollment.findUnique({
        where: { id },
        include: {
            student: true,
            classGroup: true,
        }
    })
}

export const findByStudentId = (studentId: string) => {
    return prisma.user.findFirst({
        where: {
            student: {
                id: studentId
            }
        }
    })
}

export const findStudentAndAcademicYear = (studentId: string, academicYearId: string) => {
    return prisma.studentEnrollment.findFirst({
        where: {
            studentId,
            classGroup: {
                academicYearId,
            }
        },
        include: {
            student: true,
            classGroup: true,
        }
    })
}

export const create = (data: {
    studentId: string,
    classGroupId: string,
}) => {
    return prisma.studentEnrollment.create({
        data,
        include: {
            student: true,
            classGroup: true,
        }
    })
}

export const createMany = (studentIds: string[], classGroupId: string) => {
    return prisma.studentEnrollment.createMany({
        data: studentIds.map((studentId) => ({
            studentId,
            classGroupId,
        })),
        skipDuplicates: true,
    })
}

export const updateClass = (id: string, newClassGroupId: string) => {
    return prisma.studentEnrollment.update({
        where: { id },
        data: {
            classGroupId: newClassGroupId
        },
        include: {
            student: true,
            classGroup: true,
        }
    })
}

export const remove = (id: string) => {
    return prisma.studentEnrollment.delete({
        where: { id }
    })
}