import * as roomRepository from "./room.repository";
import { CreateRoomInput, UpdateRoomInput, RoomQueryInput } from "./room.validation";
import { AppError } from "../../utils/app-error";

export const findAll = async (query: RoomQueryInput) => {
    const { search, type, isActive, page, limit } = query;

    const skip = (page - 1) * limit;

    const where = {
        ...(search && {
            OR: [
                { 
                    code: { 
                        contains: search, 
                        mode: "insensitive" as const
                    } 
                },
                { 
                    name: { 
                        contains: search,
                        mode: "insensitive" as const
                    } 
                },
            ],
        }),
        ...(type && { type }),
        ...(isActive !== undefined && { isActive }),
    };

    const [rooms, total] = await Promise.all([
        roomRepository.findMany(skip, limit, where),
        roomRepository.count(where),
    ]);

    return {
        data: rooms,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const findById = async (id: string) => {
    const room = await roomRepository.findById(id);

    if (!room) {
        throw new AppError(404, "Ruangan tidak ditemukan");
    }

    return room;
};

export const create = async (data: CreateRoomInput) => {
    const existingRoom = await roomRepository.findByCode(data.code);

    if (existingRoom) {
        throw new AppError(409, "Kode ruangan sudah digunakan");
    }

    return roomRepository.create(data);
};

export const update = async (id: string, data: UpdateRoomInput) => {
    const room = await roomRepository.findById(id);

    if (!room) {
        throw new AppError(404, "Ruangan tidak ditemukan");
    }

    if (data.code && data.code !== room.code) {
        const existingRoom = await roomRepository.findByCode(data.code);

        if (existingRoom) {
            throw new AppError(409, "Kode ruangan sudah digunakan");
        }
    }

    return roomRepository.update(id, data);
};

export const updateStatus = async (id: string) => {
    const room = await roomRepository.findById(id);

    if (!room) {
        throw new AppError(404, "Ruangan tidak ditemukan");
    }

    return roomRepository.update(id, {
        isActive: !room.isActive,
    });
};
