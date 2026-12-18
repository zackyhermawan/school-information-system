import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { CreateTeachingAssignmentInput, UpdateTeachingAssignmentInput } from "./teaching-assignment.validation";

export const findAll = (skip: number, take: number, where: Prisma.TeachingAssignmentWhereInput) => {
    return prisma.teachingAssignment.findMany({
        where,
        skip,
        take,
        orderBy: {
            createdAt: "desc",
        },
        include: {
            classGroup: {
                select: {
                    name: true,
                }
            },
            subject: {
                select: {
                    name: true
                }
            },
            teacher: {
                select: {
                    user: {
                        select: {
                           id: true,
                           name: true 
                        }
                    }
                }
            }
        }
    })
}

export const findById = (id: string) => {
    return prisma.teachingAssignment.findUnique({
        where: { id },
        include: {
            teacher: {
                include: {
                    user: {
                        select: {
                           id: true,
                           name: true,
                           username: true
                        }
                    }
                }
            },
            schedules: {
                select: {
                    room: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            },
            subject: true,
            classGroup: {
                include: {
                    academicYear: true
                }
            }
        }
    })
}

export const findDuplicateAssignment = (teacherId: string, subjectId: string, classGroupId: string) => {
    return prisma.teachingAssignment.findFirst({
        where: {
            teacherId,
            subjectId,
            classGroupId
        }
    })
}

export const findByClassGroupId = (classGroupId: string) => {
    return prisma.teachingAssignment.findMany({
        where: {classGroupId},
        include: {
            teacher: {
                select: {
                    id: true,
                    academicDegree: true,
                    user: {
                        select: {
                           id: true,
                           name: true,
                           username: true
                        }
                    }
                }
            },
            classGroup: {
                select: {
                    id: true,
                    name: true
                }
            },
            subject: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                }
            }
        }
    })
}

export const create = (data: CreateTeachingAssignmentInput) => {
    return prisma.teachingAssignment.create({
        data: {
            teacherId: data.teacherId,
            classGroupId: data.classGroupId,
            subjectId: data.subjectId
        },
        include: {
            teacher: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true
                        }
                    },
                }
            },
            subject: {
                select: {
                    id: true,
                    name: true,
                    code: true,
                }
            },
            classGroup: {
                select: {
                    id: true,
                    name: true,
                }
            }
        }
    })
}

export const update = (id: string, data: UpdateTeachingAssignmentInput) => {
    return prisma.teachingAssignment.update({
        where: { id },
        data: {
            teacherId: data.teacherId,
            classGroupId: data.classGroupId,
            subjectId: data.subjectId,
        },
        include: {
            teacher: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true
                        }
                    },
                }
            },
            subject: {
                select: {
                    id: true,
                    name: true,
                    code: true,
                }
            },
            classGroup: {
                select: {
                    id: true,
                    name: true,
                }
            }
        }
    })
}

export const count = (where: Prisma.TeachingAssignmentWhereInput) => {
    return prisma.teachingAssignment.count({
        where,
    })
}

export const remove = (id: string) => {
    return prisma.teachingAssignment.delete({
        where: { id },
    })
}