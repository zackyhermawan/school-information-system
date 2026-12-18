import { DayOfWeek } from '@prisma/client';
import { z } from 'zod';

export const DayOfWeekEnum = z.enum(DayOfWeek);

export const idParamSchema = z.object({
    id: z.string().uuid("ID jadwal pelajaran tidak valid")
})

export const createScheduleSchema = z.object({
    dayOfWeek: DayOfWeekEnum,
    timeSlotId: z.string().uuid("Time Slot ID harus berupa UUID yang valid"),
    teachingAssignmentId: z.string().uuid("Teaching Assignment ID harus berupa UUID yang valid"),
    roomId: z.string().uuid("Room ID harus berupa UUID yang valid"),
});

export const updateScheduleSchema = createScheduleSchema.partial()

export const scheduleQuerySchema = z.object({
    classGroupId: z.string().uuid("Class Group ID harus berupa UUID yang valid").optional(),
    dayOfWeek: z.enum(DayOfWeek).optional(),
})

export const classGroupIdSchema = z.object({
    classGroupId: z.string().uuid("Class Group ID harus berupa UUID yang valid"),
});

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>;
export type ScheduleQeueryInput = z.infer<typeof scheduleQuerySchema>;