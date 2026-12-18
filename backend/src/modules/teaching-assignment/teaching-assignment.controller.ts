import { RequestHandler } from "express";
import { classGroupIdParamSchema, createTeachingAssignmentSchema, idParamSchema, teachingAssignmentQuerySchema, updateTeachingAssignmentSchema } from "./teaching-assignment.validation";
import * as teachingAssignmentService from "./teaching-assignment.service"
import { UserRole } from "@prisma/client";

export const findAll: RequestHandler = async (req, res, next) => {
    try {
        const query = teachingAssignmentQuerySchema.parse(req.query);
        const result = await teachingAssignmentService.findAll(query);
        
        return res.status(200).json({
            success: true,
            message: "Data penugasan guru berhasil diambil",
            result,
        });
    } catch (error) {
        next(error)
    }
}

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const result = await teachingAssignmentService.findByid(params.id, req.user?.userId as string, req.user?.role as UserRole);

        return res.status(200).json({
            success: true,
            message: "Data penugasan guru berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error)
    }
}

export const findByClassGroupId: RequestHandler = async (req, res, next) => {
    try {
        const params = classGroupIdParamSchema.parse(req.params);
        const result = await teachingAssignmentService.findByClassGroupId(params.classGroupId)

        return res.status(200).json({
            success: true,
            message: "Data penugasan guru berhasil diambil",
            data: result,
        });
    } catch (error) {
        next (error)
    }
}

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createTeachingAssignmentSchema.parse(req.body);
        const result = await teachingAssignmentService.create(validation);

        return res.status(201).json({
            success: true,
            message: "Data penugasan guru berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error)
    }
}

export const update: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params)
        const validation = updateTeachingAssignmentSchema.parse(req.body);
        const result = await teachingAssignmentService.update(params.id, validation);

        return res.status(201).json({
            success: true,
            message: "Data penugasan guru berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error)
    }
}

export const remove: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        await teachingAssignmentService.remove(params.id);

        return res.status(200).json({
            success: true,
            message: "Data penugasan guru berhasil dihapus",
        });
    } catch (error) {
        next(error)
    }
}