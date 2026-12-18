import { prisma } from "../../lib/prisma";
import { ClassGroupsQueryInput, CreateClassGroupInput, UpdateClassGroupInput } from "./class-group.validation";

export const create = (data: CreateClassGroupInput) => {
    return prisma.classGroup.create({
        data,
        include: {
            academicYear: {
                select: {
                    id: true,
                    name: true
                }
            },
            homeroomTeacher: {
                select: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    });
};

export const findAll = (where: ClassGroupsQueryInput) => {
    return prisma.classGroup.findMany({
        where,
        include: {
            homeroomTeacher: {
                select: {
                    academicDegree: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true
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
            academicYear: {
                select: {
                    id: true,
                    name: true
                }
            },
            homeroomTeacher: {
                select: {
                    academicDegree: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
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

export const findByAcademicYear = (academicYearId: string) => {
    return prisma.classGroup.findMany({
        where: {
            academicYearId
        },
        select: {
            id: true,
            name: true,
            capacity: true,
            academicYear: {
                select: {
                    id: true,
                    name: true
                }
            },
            _count: {
                select: {
                    enrollments: true
                }
            }
        }
    })
}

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

export const remove = (id: string) => {
    return prisma.classGroup.delete({
        where: { id }
    }) 
}

export const findMyClassGroups = async (userId: string, academicYearId?: string) => {
    return prisma.classGroup.findMany({
        where: {
            academicYearId,
            teachingAssignments: {
                some: {
                    teacher: {
                        userId,
                    },
                },
            },
        },
        orderBy: {
            name: 'asc',
        },
    });
};
