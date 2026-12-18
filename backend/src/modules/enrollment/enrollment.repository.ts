import { Prisma } from "@prisma/client"
import { prisma } from "../../lib/prisma"
import { CreateEnrollmentInput } from "./enrollment.validation";

export const findAll = (classGroupId?: string) => {
    return prisma.studentEnrollment.findMany({
        where: { classGroupId },
        include: {
            student: {
                select: {
                    id: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            isActive: true
                        }
                    }
                }
            }
        },
        orderBy: {
            student: {
                user: {
                    username: "asc",
                }
            }
        }
    })
}

export const count = (where: Prisma.StudentEnrollmentWhereInput) => {
    return prisma.studentEnrollment.count({
        where,
    });
};

export const findUnsignedStudents = async (academicYearId: string, search?: string) => {
  return prisma.student.findMany({
    where: {
        user: {
            is: {
                isActive: true,
            },
        },
        enrollments: {
            none: {
                classGroup: {
                    academicYearId,
                },
            },
        },
        ...(search && {
            user: {
                is: {
                    isActive: true,
                    OR: [
                        {
                            name: {
                            contains: search,
                            mode: 'insensitive',
                            },
                        },
                        {
                            username: {
                            contains: search,
                            mode: 'insensitive',
                            },
                        },
                    ],
                },
            },
        }),
    },
    select: {
      id: true,
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          isActive: true
        },
      },
    },
    orderBy: {
      user: {
        name: 'asc',
      },
    },
  })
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

export const create = (data: CreateEnrollmentInput) => {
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

export const transferClass = (id: string, newClassGroupId: string) => {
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