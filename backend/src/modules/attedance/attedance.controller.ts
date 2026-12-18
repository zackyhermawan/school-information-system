import { RequestHandler } from "express";
import * as attendanceService from "./attedance.service"
import { attendanceHistoryQuerySchema, attendanceSummaryQuerySchema, createAttendanceSchema, idParamSchema, studentParamsSchema, teachingAssignmentParamSchema, updateAttendanceSchema } from "./attedance.validation";
import { UserRole } from "@prisma/client";

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createAttendanceSchema.parse(req.body);
        const userId = req.user?.userId as string

        const attendance = await attendanceService.createAttendance(userId, validation);

        return res.status(201).json({
            success: true,
            message: "Berhasil menyimpan presensi",
            data: attendance,
        });
    } catch (error) {
        next(error);
    }
};

export const findSessionById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const result = await attendanceService.findSessionById(params.id, req.user?.userId as string, req.user?.role as UserRole);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil detail presensi",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateAttendance: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const body = updateAttendanceSchema.parse(req.body);

        const result = await attendanceService.updateAttendance(req.user?.userId as string, params.id, body);

        return res.status(200).json({
            success: true,
            message: "Presensi berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findAllHistory: RequestHandler = async (req, res, next) => {
    try {
        const filters = attendanceHistoryQuerySchema.parse(req.query);
        const result = await attendanceService.findAllHistory(req.user?.userId as string, req.user?.role as UserRole, filters);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil riwayat presensi",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findAttendanceSummary: RequestHandler = async (req, res, next) => {
    try {
        const filters = attendanceSummaryQuerySchema.parse(req.query);
        const result = await attendanceService.findAttendanceSummary(req.user?.userId as string, req.user?.role as UserRole, filters);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil rekap presensi",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMySubjects: RequestHandler = async (req, res, next) => {
    try {
        const result = await attendanceService.findMySubjects(req.user?.userId as string);

        res.status(200).json({
            message: "Daftar mata pelajaran berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMySubjectHistory: RequestHandler = async (req, res, next) => {
    try {
        const { teachingAssignmentId } = teachingAssignmentParamSchema.parse(req.params);

        const result = await attendanceService.findMySubjectHistory(req.user?.userId as string, teachingAssignmentId);

        res.status(200).json({
            message: "Riwayat presensi berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getChildSubjects: RequestHandler = async (req, res, next) => {
    try {
        const { studentId } = studentParamsSchema.parse(req.params);

        const result = await attendanceService.findChildSubjects(req.user?.userId as string, studentId);

        res.status(200).json({
            message: "Daftar mata pelajaran anak berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getChildSubjectHistory: RequestHandler = async (req, res, next) => {
    try {
        const { studentId } = studentParamsSchema.parse(req.params);
        const { teachingAssignmentId } = teachingAssignmentParamSchema.parse(req.params) 

        const result = await attendanceService.findChildSubjectHistory(req.user?.userId as string, studentId, teachingAssignmentId);

        res.status(200).json({
            message: "Riwayat presensi anak berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};