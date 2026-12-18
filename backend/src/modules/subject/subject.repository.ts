import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { SubjectQueryInput } from "./subject.validation";

export const findMany = (where: SubjectQueryInput) => {
    return prisma.subject.findMany({
        where,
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

export const updateStatus = (id: string) => {
    return prisma.$transaction(async (tx) => {
        const current = await tx.subject.findFirstOrThrow({
            where: { id },
            select: { isActive: true },
        });

        return tx.subject.update({
            where: { id },
            data: { isActive: !current.isActive },
        });
    });
};

export const findMySubjects = async (userId: string, academicYearId?: string) => {
  return prisma.subject.findMany({
    where: {
      teachingAssignments: {
        some: {
          teacher: {
            userId,
          },
          classGroup: {
            academicYearId,
          }
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });
};