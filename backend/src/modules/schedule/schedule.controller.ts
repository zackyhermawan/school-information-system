import { RequestHandler } from "express";
import * as scheduleService from "./schedule.service"
import { createScheduleSchema, idParamSchema, scheduleQuerySchema, updateScheduleSchema } from "./schedule.validation";

export const findScheduleByClass: RequestHandler = async (req, res, next) => {
    try {
        const query = scheduleQuerySchema.parse(req.query);
        const schedules = await scheduleService.findScheduleByClass(query);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil data jadwal",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const { id } = idParamSchema.parse(req.params);
        const schedules = await scheduleService.findById(id);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil data jadwal",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};

export const findMyTeachingSchedule: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user?.userId as string
        const schedules = await scheduleService.findMyTeachingSchedule(userId);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil jadwal mengajar",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};

export const findTeacherTodaySchedule: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user?.userId as string

        const schedules = await scheduleService.findTeacherTodaySchedule(userId);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil jadwal mengajar hari ini",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};


export const findMyStudentSchedule: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user?.userId as string

        const schedules = await scheduleService.findMyStudentSchedule(userId);

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil jadwal pelajaran",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};

export const create: RequestHandler = async (req, res, next) => {
    try {
        const validation = createScheduleSchema.parse(req.body)
        const schedules = await scheduleService.create(validation);

        return res.status(200).json({
            success: true,
            message: "Berhasil menambah data jadwal",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};

export const update: RequestHandler = async (req, res, next) => {
    try {
        const { id } = idParamSchema.parse(req.params)
        const validation = updateScheduleSchema.parse(req.body)
        const schedules = await scheduleService.update(id, validation);

        return res.status(200).json({
            success: true,
            message: "Berhasil memperbarui data jadwal",
            data: schedules,
        });
    } catch (error) {
        next(error);
    }
};

export const remove: RequestHandler = async (req, res, next) => {
    try {
        const { id } = idParamSchema.parse(req.params)
        await scheduleService.remove(id);

        return res.status(200).json({
            success: true,
            message: "Berhasil menghapus data jadwal",
        });
    } catch (error) {
        next(error);
    }
};

