import { DayOfWeek } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { CreateScheduleInput, ScheduleQeueryInput, UpdateScheduleInput } from "./schedule.validation";

export const findByClassGroup = (where: ScheduleQeueryInput) => {
    return prisma.schedule.findMany({
        where,
        include: {
            timeSlot: true,
            room: true,
            teachingAssignment: {
                include: {
                    subject: true,
                    teacher: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            },
        },
        orderBy: [
            { dayOfWeek: 'asc' },
            { timeSlot: { startTime: 'asc' } },
        ],
    });
}

export const findByTeacherUserId = (userId: string) => {
    return prisma.schedule.findMany({
        where: {
            teachingAssignment: {
                teacher: {
                    userId,
                },
                classGroup: {
                    academicYear: {
                        is: {
                            isActive: true,
                        },
                    },
                },
            }
        },
        include: {
            timeSlot: true,
            room: true,
            teachingAssignment: {
                include: {
                    subject: true,
                    classGroup: true,
                },
            },
        },
        orderBy: [
            { dayOfWeek: "asc" },
            { timeSlot: { startTime: "asc" } },
        ],
    });
};

export const findTeacherSchedules = (userId: string, dayOfWeek: DayOfWeek, date: Date) => {
    return prisma.schedule.findMany({
        where: {
            dayOfWeek,
            teachingAssignment: {
                teacher: {
                    userId,
                },
                classGroup: {
                    academicYear: {
                        is: {
                            isActive: true,
                        },
                    },
                },
            },
        },
        include: {
            timeSlot: true,
            room: true,
            teachingAssignment: {
                include: {
                    subject: true,
                    classGroup: true,
                    teacher: {
                        select: {
                            id: true,
                        },
                    },
                    attendanceSessions: {
                        where: {
                            date,
                        },
                        select: {
                            id: true,
                            date: true,
                            _count: {
                                select: {
                                    records: true,
                                },
                            },
                        },
                    },
                },
            },
        },
        orderBy: [
            { timeSlot: { startTime: "asc" } },
        ],
    });
};

export const findByStudentUserId = (userId: string) => {
    return prisma.schedule.findMany({
        where: {
            teachingAssignment: {
                classGroup: {
                    academicYear: {
                        is: {
                            isActive: true,
                        },
                    },
                    enrollments: {
                        some: {
                            student: {
                                userId,
                            },
                        },
                    },
                },
            },
        },
        include: {
            timeSlot: true,
            room: true,
            teachingAssignment: {
                include: {
                    subject: true,
                    teacher: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                    classGroup: true,
                },
            },
        },
        orderBy: [
            { dayOfWeek: "asc" },
            { timeSlot: { startTime: "asc" } },
        ],
    });
};

export const checkRoomConflict = (roomId: string, dayOfWeek: DayOfWeek, timeSlotId: string) => {
    return prisma.schedule.findFirst({
        where: {
            roomId,
            dayOfWeek,
            timeSlotId,
        },
    });
}

export const findById = (id: string) => {
    return prisma.schedule.findUnique({
        where: {id}
    })
}

export const findByDayOfWeek = (dayOfWeek: DayOfWeek) => {
    return prisma.schedule.findFirst({
        where: {dayOfWeek}
    })
}

export const create = (data: CreateScheduleInput) => {
    return prisma.schedule.create({
        data,
        include: {
            timeSlot: true,
            room: true,
            teachingAssignment: {
                include: {
                    subject: true,
                    teacher: {
                        include: {
                            user: { select: { name: true } },
                        },
                    },
                },
            },
        },
    });
}


export const update = (id: string, data: UpdateScheduleInput) => {
    return prisma.schedule.update({
        where: {id},
        data,
        include: {
            timeSlot: true,
            room: true,
            teachingAssignment: {
                include: {
                    subject: true,
                    teacher: {
                        include: {
                            user: { select: { name: true } },
                        },
                    },
                },
            },
        },
    });
}

export const remove = (id: string) => {
    return prisma.schedule.delete({
        where: { id },
    });
}