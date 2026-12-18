import { RequestHandler } from "express";
import * as subjectService from "./subject.service";
import { createSubjectSchema, idParamsSchema, subjectQuerySchema, teacherSubjectsQuerySchema, updateSubjectSchema } from "./subject.validation";

export const getSubjects: RequestHandler = async (req, res, next) => {
    try {
        const query = subjectQuerySchema.parse(req.query);
        const result = await subjectService.findAll(query);

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil data mata pelajaran",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getSubjectById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamsSchema.parse(req.params);
        const result = await subjectService.getById(params.id);

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil detail mata pelajaran",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createSubject: RequestHandler = async (req, res, next) => {
    try {
        const validation = createSubjectSchema.parse(req.body);
        const result = await subjectService.create(validation);

        res.status(201).json({
            success: true,
            message: "Mata pelajaran berhasil ditambahkan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateSubject: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamsSchema.parse(req.params);
        const validation = updateSubjectSchema.parse(req.body);
        const result = await subjectService.update(params.id, validation);

        res.status(200).json({
            success: true,
            message: "Mata pelajaran berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateSubjectStatus: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamsSchema.parse(req.params);
        const result = await subjectService.updateStatus(params.id);

        res.status(200).json({
            success: true,
            message: "Status mata pelajaran berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMySubjects: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.userId as string
    const { academicYearId } = teacherSubjectsQuerySchema.parse(req.query);

    const result = await subjectService.findMySubjects(userId, academicYearId);

    res.status(200).json({
      success: true,
      message: 'Daftar mata pelajaran berhasil diambil',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};