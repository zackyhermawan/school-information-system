import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("ID slot waktu tidak valid")
})

export const createTimeSlotSchema = z.object({
    name: z.string().min(1, "Nama sesi wajib diisi"),
    startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format jam harus HH:mm (contoh: 07:00)"),
    endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format jam harus HH:mm (contoh: 07:45)"),
    isBreak: z.boolean().optional().default(false),
});

export const updateTimeSlotSchema = createTimeSlotSchema.partial();

export type CreateTimeSlotInput = z.infer<typeof createTimeSlotSchema>;
export type UpdateTimeSlotInput = z.infer<typeof updateTimeSlotSchema>;