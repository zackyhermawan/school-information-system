import { RequestHandler } from "express";
import { academicYearIdSchema, bulkEnrollmentSchema, classGroupIdSchema, createEnrollmentSchema, enrollmentQuerySchema, findUnassignedStudentsQuerySchema, transferEnrollmentSchema } from "./enrollment.validation";
import * as enrollmentService from "./enrollment.service";
import { idParamSchema } from "../academic-year/academic-year.validation";

export const findAll: RequestHandler = async (req, res, next) => {
    try {
        const params = classGroupIdSchema.parse(req.params);
        const result = await enrollmentService.findAll(params.classGroupId);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil data enrollment siswa",
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

export const findUnsignedStudents: RequestHandler = async (req, res, next) => {
    try {
        const params = academicYearIdSchema.parse(req.params);
        const query = findUnassignedStudentsQuerySchema.parse(req.query)
        const result = await enrollmentService.findUnsignedStudents(params.academicYearId, query.search);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil daftar siswa yang belum memiliki kelas",
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createEnrollmentSchema.parse(req.body);
        const result = await enrollmentService.create(validation);

        return res.status(201).json({
            success: true,
            message: "Berhasil menambahkan enrollment siswa",
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

export const createMany: RequestHandler = async (req, res, next) => {
    try {
        const validation = bulkEnrollmentSchema.parse(req.body);
        const result = await enrollmentService.createMany(validation);

        return res.status(201).json({
            success: true,
            message: "Berhasil menambahkan enrollment siswa",
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const result = await enrollmentService.findById(params.id);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil detail enrollment siswa",
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

export const transferEnrollment: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const validation = transferEnrollmentSchema.parse(req.body);

        const result = await enrollmentService.transferEnrollment(params.id, validation.newClassGroupId);

        return res.status(200).json({
            success: true,
            message: "Berhasil memindahkan enrollment siswa",
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

export const remove: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        await enrollmentService.remove(params.id);

        return res.status(200).json({
            success: true,
            message: "Berhasil menghapus enrollment siswa",
        });
    } catch (error) {
        next(error);
    }
}
