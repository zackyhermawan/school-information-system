import { AppError } from "../../utils/app-error";
import * as academicYearRepository from "./academic-year.repository";
import { AcademicYearQueryInput, CreateAcademicYearInput, UpdateAcademicYearInput } from "./academic-year.validation";

export const create = async (data: CreateAcademicYearInput) => {
    const existing = await academicYearRepository.findByName(data.name);

    if (existing) {
        throw new AppError(409, "Tahun ajaran sudah terdaftar");
    }

    const nextStartDate = data.startDate
    const nextEndDate = data.endDate

    if (nextEndDate <= nextStartDate) {
        throw new AppError(400, "Tanggal akhir harus setelah tanggal mulai");
    }

    return academicYearRepository.create(data);
};

export const findAll = async (query: AcademicYearQueryInput) => {
    const { isActive } = query

    const where = {
        ...(isActive !== undefined && { isActive }),
    }

    return academicYearRepository.findAll(where);
};

export const findById = async (id: string) => {
    const academicYear = await academicYearRepository.findById(id);

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran tidak ditemukan");
    }

    return academicYear;
};

export const findActiveAcademicYear = async () => {
    const academicYear = await academicYearRepository.findActiveAcademicYear();

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran aktif tidak ditemukan");
    }

    return academicYear;
};


export const update = async (id: string, data: UpdateAcademicYearInput) => {
    const academicYear = await academicYearRepository.findById(id);

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran tidak ditemukan");
    }

    if (academicYear.isActive) {
        throw new AppError(400, "Tahun ajaran aktif tidak dapat diubah");
    }

    const nextStartDate = data.startDate ?? academicYear.startDate;
    const nextEndDate = data.endDate ?? academicYear.endDate;

    if (nextEndDate <= nextStartDate) {
        throw new AppError(400, "Tanggal akhir harus setelah tanggal mulai");
    }

    if (data.name && data.name !== academicYear.name) {
        const existing = await academicYearRepository.findByName(data.name);

        if (existing) {
            throw new AppError(409, "Nama tahun ajaran sudah digunakan");
        }
    }

    return academicYearRepository.update(id, data);
};

export const activate = async (id: string) => {
    const academicYear = await academicYearRepository.findById(id);

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran tidak ditemukan");
    }

    if (academicYear.isActive) {
        throw new AppError(400, "Tahun ajaran sudah aktif");
    }

    return academicYearRepository.activate(id);
};
