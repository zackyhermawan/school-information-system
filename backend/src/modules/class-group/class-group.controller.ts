import { RequestHandler } from "express";
import * as classGroupService from "./class-group.service";
import { createClassGroupSchema, updateClassGroupSchema, idParamSchema, classGroupsQuerySchema, academicYearIdSchema } from "./class-group.validation";

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createClassGroupSchema.parse(req.body);

        const result = await classGroupService.create(validation);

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
        const query = classGroupsQuerySchema.parse(req.query)
        const result = await classGroupService.findAll(query);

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

export const findByAcademicYearId: RequestHandler = async (req, res, next) => {
    try {
        const params = academicYearIdSchema.parse(req.params);
        const result = await classGroupService.findById(params.academicYearId ?? "");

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

export const remove: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);

        await classGroupService.remove(params.id);

        return res.status(200).json({
            success: true,
            message: "Kelas berhasil dihapus",
            data: null,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyClassGroups: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user?.userId as string
        const { academicYearId } = academicYearIdSchema.parse(req.query)
        const result = await classGroupService.findMyClassGroups(userId, academicYearId);

        res.status(200).json({
            success: true,
            message: 'Daftar kelas berhasil diambil',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};