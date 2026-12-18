import { Request, Response, NextFunction } from "express";
import * as timeSlotService from "./time-slot.service";
import { createTimeSlotSchema, idParamSchema } from "./time-slot.validation";

export const findAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await timeSlotService.findAll();

        return res.status(200).json({
            success: true,
            message: "Data slot waktu berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const params = idParamSchema.parse(req.params)
        const result = await timeSlotService.findById(params.id);

        return res.status(200).json({
            success: true,
            message: "Data slot waktu berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await timeSlotService.create(req.body);
        
        return res.status(201).json({
            success: true,
            message: "Data slot waktu berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const params = idParamSchema.parse(req.params)
        const validation = createTimeSlotSchema.parse(req.body)
        const result = await timeSlotService.update(params.id, validation);
        
        return res.status(200).json({
            success: true,
            message: "Data slot waktu berhasil diubah",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const params = idParamSchema.parse(req.params)
        await timeSlotService.remove(params.id);
        
        return res.status(200).json({
            success: true,
            message: "Data slot waktu berhasil dihapus",
        });
    } catch (error) {
        next(error);
    }
};