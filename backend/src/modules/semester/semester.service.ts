import { AppError } from "../../utils/app-error";
import * as academicYearRepository from "../academic-year/academic-year.repository";
import * as semesterRepository from "./semester.repository";
import { CreateSemesterInput, UpdateSemesterInput } from "./semester.validation";

const validateSemesterDates = (startDate: Date, endDate: Date, academicYearStartDate: Date, academicYearEndDate: Date) => {
    if (startDate < academicYearStartDate || endDate > academicYearEndDate) {
        throw new AppError(400, "Tanggal semester harus berada dalam rentang tahun ajaran");
    }

    if (endDate <= startDate) {
        throw new AppError(400, "Tanggal akhir harus setelah tanggal mulai");
    }
};

export const create = async (data: CreateSemesterInput) => {
    const academicYear = await academicYearRepository.findById(data.academicYearId);

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran tidak ditemukan");
    }

    const existing = await semesterRepository.findByType(data.academicYearId, data.type);

    if (existing) {
        throw new AppError(409, "Jenis semester tersebut sudah terdaftar pada tahun ajaran ini");
    }

    validateSemesterDates(data.startDate, data.endDate, academicYear.startDate, academicYear.endDate);

    return semesterRepository.create(data);
};

export const findAll = async (academicYearId: string) => {
    const academicYear = await academicYearRepository.findById(academicYearId);

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran tidak ditemukan");
    }

    return semesterRepository.findAll(academicYearId);
};

export const findById = async (id: string) => {
    const semester = await semesterRepository.findById(id);

    if (!semester) {
        throw new AppError(404, "Semester tidak ditemukan");
    }
    
    return semester
};

export const update = async (id: string, data: UpdateSemesterInput) => {
    const semester = await semesterRepository.findById(id);

    if (!semester) {
        throw new AppError(404, "Semester tidak ditemukan");
    }

    if (semester.isActive) {
        throw new AppError(400, "Semester aktif tidak dapat diubah");
    }

    const nextStartDate = data.startDate ?? semester.startDate;
    const nextEndDate = data.endDate ?? semester.endDate;

    validateSemesterDates(nextStartDate, nextEndDate, semester.academicYear.startDate, semester.academicYear.endDate);

    return semesterRepository.update(id, data);
};

export const activate = async (id: string) => {
    const semester = await semesterRepository.findById(id);

    if (!semester) {
        throw new AppError(404, "Semester tidak ditemukan");
    }

    if (!semester.academicYear.isActive) {
        throw new AppError(400, "Aktifkan tahun ajaran terlebih dahulu");
    }

    if (semester.isActive) {
        throw new AppError(400, "Semester sudah aktif");
    }

    return semesterRepository.activate(id);
};