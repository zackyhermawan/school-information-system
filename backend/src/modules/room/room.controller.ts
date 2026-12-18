import { RequestHandler } from "express";
import * as roomService from "./room.service";
import { createRoomSchema, idParamsSchema, roomQuerySchema, updateRoomSchema } from "./room.validation";

export const getRooms: RequestHandler = async (req, res, next) => {
    try {
        const query = roomQuerySchema.parse(req.query);
        const result = await roomService.findAll(query);

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil data ruangan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getRoomById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamsSchema.parse(req.params);
        const result = await roomService.findById(params.id);

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil detail ruangan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createRoom: RequestHandler = async (req, res, next) => {
    try {
        const validation = createRoomSchema.parse(req.body);
        const result = await roomService.create(validation);

        res.status(201).json({
            success: true,
            message: "Ruangan berhasil ditambahkan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateRoom: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamsSchema.parse(req.params);
        const validation = updateRoomSchema.parse(req.body);
        const result = await roomService.update(params.id, validation);

        res.status(200).json({
            success: true,
            message: "Ruangan berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateRoomStatus: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamsSchema.parse(req.params);
        const result = await roomService.updateStatus(params.id);

        res.status(200).json({
            success: true,
            message: "Status ruangan berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};