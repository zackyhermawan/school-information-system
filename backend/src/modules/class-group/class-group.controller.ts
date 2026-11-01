import { RequestHandler } from "express";
import * as classGroupService from "./class-group.service";
import { createClassGroupSchema, updateClassGroupSchema, idParamSchema, academicYearIdSchema } from "./class-group.validation";

export const create: RequestHandler = async (req, res, next) => {
    try {
        const params = academicYearIdSchema.parse(req.params);
        const validation = createClassGroupSchema.parse(req.body);

        const result = await classGroupService.create(params.academicYearId, validation);

        return res.status(201).json({
            success: true,
            message: "Kelas berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findAll: RequestHandler = async (req, res, next) => {
    try {
        const query = academicYearIdSchema.parse(req.query);
        const result = await classGroupService.findAll(query.academicYearId);

        return res.status(200).json({
            success: true,
            message: "Data kelas berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const result = await classGroupService.findById(params.id);

        return res.status(200).json({
            success: true,
            message: "Detail kelas berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const update: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const validation = updateClassGroupSchema.parse(req.body);

        const result = await classGroupService.update(params.id, validation);

        return res.status(200).json({
            success: true,
            message: "Kelas berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};