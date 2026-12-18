import * as timeSlotRepository from "./time-slot.repository";
import * as scheduleRepository from "../schedule/schedule.repository";
import { CreateTimeSlotInput, UpdateTimeSlotInput } from "./time-slot.validation";
import { AppError } from "../../utils/app-error"; 

export const findAll = async () => {
    return timeSlotRepository.findAll();
};

export const findById = async (id: string) => {
    const slot = await timeSlotRepository.findById(id);
    if (!slot) {
        throw new AppError(404, "Sesi waktu tidak ditemukan");
    }
    return slot;
};

export const create = async (data: CreateTimeSlotInput) => {
    if (data.startTime >= data.endTime) {
        throw new AppError(400, "Jam mulai tidak boleh lebih besar atau sama dengan jam selesai");
    }
    
    return timeSlotRepository.create(data);
};

export const update = async (id: string, data: UpdateTimeSlotInput) => {
    await findById(id);

    if (data.startTime && data.endTime && data.startTime >= data.endTime) {
        throw new AppError(400, "Jam mulai tidak boleh lebih besar atau sama dengan jam selesai");
    }

    return timeSlotRepository.update(id, data);
};

export const remove = async (id: string) => {
    await findById(id);
    
    const schedule = await scheduleRepository.findById(id)

    if(schedule) {
        throw new AppError(404, "Tidak bisa dihapus karena sudah ada ditambahkan di jadwal")
    }
    
    return timeSlotRepository.remove(id);
};