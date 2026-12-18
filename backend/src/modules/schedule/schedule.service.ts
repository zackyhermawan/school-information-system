import * as scheduleRepository from "./schedule.repository"
import * as classGroupRepository from "../class-group/class-group.repository"
import { AppError } from "../../utils/app-error";
import { CreateScheduleInput, ScheduleQeueryInput, UpdateScheduleInput } from "./schedule.validation";
import { DayOfWeek } from "@prisma/client";

const DAYS: DayOfWeek[] = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

export const findScheduleByClass = async (query: ScheduleQeueryInput) => {
    const { classGroupId, dayOfWeek } = query;

    const where = {
        ...(classGroupId && {
            teachingAssignment: {
                classGroupId: classGroupId,
            },
        }),
        ...(dayOfWeek && { dayOfWeek }),
    }

    return await scheduleRepository.findByClassGroup(where);
}

export const findById = async (id: string) => {
    const schedule = await scheduleRepository.findById(id);
    if (!schedule) {
        throw new AppError(404, "Jadwal pelajaran tidak ditemukan")
    }
    
    return schedule
}

export const findMyTeachingSchedule = async (userId: string) => {
    const { date, dayOfWeek } = getSchoolDate();

    const schedules = await scheduleRepository.findByTeacherUserId(userId);

    const groupedSchedules = new Map<string, any>();

    for (const schedule of schedules) {
        const assignmentId = schedule.teachingAssignmentId;
        const groupKey = `${assignmentId}-${schedule.dayOfWeek}`;

        if (!groupedSchedules.has(groupKey)) {
            groupedSchedules.set(groupKey, {
                teachingAssignmentId: assignmentId,
                dayOfWeek: schedule.dayOfWeek,
                subject: schedule.teachingAssignment.subject,
                classGroup: schedule.teachingAssignment.classGroup,
                timeSlots: [],
            });
        }

        const lesson = groupedSchedules.get(groupKey);

        lesson.timeSlots.push({
            scheduleId: schedule.id,
            timeSlot: schedule.timeSlot,
            room: schedule.room,
        });
    }

    const days = DAYS.map((day) => ({
        dayOfWeek: day,
        lessons: Array.from(groupedSchedules.values())
            .filter((lesson) => lesson.dayOfWeek === day)
            .map((lesson) => ({
                ...lesson,
                timeSlots: lesson.timeSlots.sort(
                    (a: any, b: any) =>
                        a.timeSlot.startTime.localeCompare(b.timeSlot.startTime)
                ),
            })),
    }));

    return {
        date,
        dayOfWeek,
        days,
    };
};

export const getSchoolDate = () => {
    const dateString = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

    const date = new Date(`${dateString}T00:00:00.000Z`);
    const dayIndex = date.getUTCDay();

    const dayOfWeek = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
    ][dayIndex] as DayOfWeek;

    return { date, dayOfWeek };
};

export const findTeacherTodaySchedule = async (userId: string) => {
    const { date, dayOfWeek } = getSchoolDate();

    const schedules = await scheduleRepository.findTeacherSchedules(userId, dayOfWeek, date);

    const groupedSchedules = new Map<string, any>();

    for (const schedule of schedules) {
        const assignment = schedule.teachingAssignment;
        const assignmentId = schedule.teachingAssignmentId;

        if (!groupedSchedules.has(assignmentId)) {
            groupedSchedules.set(assignmentId, {
                teachingAssignmentId: assignmentId,
                subject: assignment.subject,
                classGroup: assignment.classGroup,
                teacherId: assignment.teacher.id,
                attendanceSession: assignment.attendanceSessions[0] ?? null,
                timeSlots: [],
            });
        }

        groupedSchedules.get(assignmentId).timeSlots.push({
            scheduleId: schedule.id,
            timeSlot: schedule.timeSlot,
            room: schedule.room,
        });
    }

    return {
        date,
        dayOfWeek,
        lessons: Array.from(groupedSchedules.values()),
    };
};

export const findMyStudentSchedule = async (userId: string) => {
    return await scheduleRepository.findByStudentUserId(userId);
};

export const create = async (data: CreateScheduleInput) => {
    const roomConflict = await scheduleRepository.checkRoomConflict(data.roomId, data.dayOfWeek as DayOfWeek, data.timeSlotId);

    if (roomConflict) {
        throw new AppError(409, "Ruangan tersebut sudah digunakan pada hari dan jam pelajaran yang sama!");
    }

    return await scheduleRepository.create(data);
}

export const update = async (id: string, data: UpdateScheduleInput) => {
    if (data.roomId && data.dayOfWeek && data.teachingAssignmentId && data.timeSlotId) {
        const roomConflict = await scheduleRepository.checkRoomConflict(data.roomId, data.dayOfWeek as DayOfWeek, data.timeSlotId);
    
        if (roomConflict) {
            throw new AppError(409, "Ruangan tersebut sudah digunakan pada hari dan jam pelajaran yang sama!");
        }
    }

    return await scheduleRepository.update(id, data);
}

export const remove = async (id: string) => {
    const schedule = await scheduleRepository.findById(id);
    
    if(!schedule) {
        throw new AppError(404, "Jadwal pelajaran tidak ditemukan")
    }

    return scheduleRepository.remove(id)
}