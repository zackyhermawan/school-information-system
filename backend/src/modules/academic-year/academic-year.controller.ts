import { RequestHandler } from "express";
import * as academicYearService from "./academic-year.service";
import { createAcademicYearSchema, idParamSchema, updateAcademicYearSchema } from "./academic-year.validation";

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createAcademicYearSchema.parse(req.body);
        const result = await academicYearService.create(validation);

        return res.status(201).json({
            success: true,
            message: "Tahun ajaran berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findAll: RequestHandler = async (_req, res, next) => {
    try {
        const result = await academicYearService.findAll();

        return res.status(200).json({
            success: true,
            message: "Data tahun ajaran berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const param = idParamSchema.parse(req.params)
        const result = await academicYearService.findById(param.id);

        return res.status(200).json({
            success: true,
            message: "Detail tahun ajaran berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const update: RequestHandler = async (req, res, next) => {
    try {
        const param = idParamSchema.parse(req.params)
        const validation = updateAcademicYearSchema.parse(req.body);
        const result = await academicYearService.update(param.id, validation);

        return res.status(200).json({
            success: true,
            message: "Tahun ajaran berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const activate: RequestHandler = async (req, res, next) => {
    try {
        const param = idParamSchema.parse(req.params)
        const result = await academicYearService.activate(param.id);

        return res.status(200).json({
            success: true,
            message: "Tahun ajaran berhasil diaktifkan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
