import { RequestHandler } from "express";
import * as semesterService from "./semester.service";
import {createSemesterSchema, idParamSchema, updateSemesterSchema } from "./semester.validation";
import { academicYearIdSchema } from "./semester.validation";

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createSemesterSchema.parse(req.body);

        const result = await semesterService.create(validation);

        return res.status(201).json({
            success: true,
            message: "Semester berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findAll: RequestHandler = async (req, res, next) => {
    try {
        const params = academicYearIdSchema.parse(req.params);
        const result = await semesterService.findAll(params.academicYearId);

        return res.status(200).json({
            success: true,
            message: "Data semester berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const result = await semesterService.findById(params.id);

        return res.status(200).json({
            success: true,
            message: "Data semester berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const update: RequestHandler = async (req, res, next) => {
    try {
        const param = idParamSchema.parse(req.params);
        const validation = updateSemesterSchema.parse(req.body);
        const result = await semesterService.update(param.id, validation);

        return res.status(200).json({
            success: true,
            message: "Semester berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const activate: RequestHandler = async (req, res, next) => {
    try {
        const param = idParamSchema.parse(req.params)
        const result = await semesterService.activate(param.id);

        return res.status(200).json({
            success: true,
            message: "Semester berhasil diaktifkan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};