import { RoomType } from "@prisma/client";
import { z } from "zod";

export const idParamsSchema = z.object({
    id: z.string().uuid({ message: "ID ruangan tidak valid" }),
});

export const createRoomSchema = z.object({
    code: z.string().trim().min(1, "Kode ruangan wajib diisi"),
    name: z.string().trim().min(1, "Nama ruangan wajib diisi"),
    type: z.enum(RoomType).optional(),
    capacity: z.number().int("Kapasitas harus berupa bilangan bulat").positive("Kapasitas harus lebih dari 0").nullable().optional(),
});

export const updateRoomSchema = z.object({
    code: z.string().trim().min(1, "Kode ruangan wajib diisi").optional(),
    name: z.string().trim().min(1, "Nama ruangan wajib diisi").optional(),
    type: z.enum(RoomType).optional(),
    capacity: z.number().int("Kapasitas harus berupa bilangan bulat").positive("Kapasitas harus lebih dari 0").nullable().optional(),
});

export const roomQuerySchema = z.object({
    search: z.string().trim().optional(),
    type: z.enum(RoomType).optional(),
    isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
})

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type RoomQueryInput = z.infer<typeof roomQuerySchema>;