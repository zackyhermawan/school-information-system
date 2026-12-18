import { prisma } from "../../lib/prisma";
import { CreateTimeSlotInput, UpdateTimeSlotInput } from "./time-slot.validation";

export const findAll = async () => {
    return prisma.timeSlot.findMany({
        orderBy: [
            { startTime: "asc" }
        ],
    });
};

export const findById = async (id: string) => {
    return prisma.timeSlot.findUnique({
        where: { id },
    });
};

export const create = async (data: CreateTimeSlotInput) => {
    return prisma.timeSlot.create({
        data,
    });
};

export const update = async (id: string, data: UpdateTimeSlotInput) => {
    return prisma.timeSlot.update({
        where: { id },
        data,
    });
};

export const remove = async (id: string) => {
    return prisma.timeSlot.delete({
        where: { id },
    });
};