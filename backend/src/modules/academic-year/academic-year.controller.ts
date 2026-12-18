import { RequestHandler } from "express";
import * as academicYearService from "./academic-year.service";
import { AcademicYearQuerySchema, createAcademicYearSchema, idParamSchema, updateAcademicYearSchema } from "./academic-year.validation";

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

export const findAll: RequestHandler = async (req, res, next) => {
    try {
        const query = AcademicYearQuerySchema.parse(req.query)
        const result = await academicYearService.findAll(query);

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

export const findActiveAcademicYear: RequestHandler = async (req, res, next) => {
    try {
        const result = await academicYearService.findActiveAcademicYear();

        return res.status(200).json({
            success: true,
            message: "Tahun ajaran aktif berhasil diambil",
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
