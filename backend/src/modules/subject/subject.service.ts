import * as subjectRepository from "./subject.repository";
import { CreateSubjectInput, UpdateSubjectInput, SubjectQueryInput } from "./subject.validation";
import { AppError } from "../../utils/app-error";

export const findAll = async (query: SubjectQueryInput) => {
    const { search, isActive, page, limit } = query;

    const skip = (page - 1) * limit;

    const where = {
        ...(search && {
            OR: [
                { code: { contains: search, mode: "insensitive" as const } },
                { name: { contains: search, mode: "insensitive" as const } },
            ],
        }),
        ...(isActive !== undefined && { isActive }),
    };

    const [subjects, total] = await Promise.all([
        subjectRepository.findMany(skip, limit, where),
        subjectRepository.count(where),
    ]);

    return {
        data: subjects,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getById = async (id: string) => {
    const subject = await subjectRepository.findById(id);

    if (!subject) {
        throw new AppError(404, "Mata pelajaran tidak ditemukan");
    }

    return subject;
};

export const create = async (data: CreateSubjectInput) => {
    const existingSubject = await subjectRepository.findByCode(data.code);

    if (existingSubject) {
        throw new AppError(409, "Kode mata pelajaran sudah digunakan");
    }

    return subjectRepository.create(data);
};

export const update = async (id: string, data: UpdateSubjectInput) => {
    const subject = await subjectRepository.findById(id);

    if (!subject) {
        throw new AppError(404, "Mata pelajaran tidak ditemukan");
    }

    if (data.code && data.code !== subject.code) {
        const existingSubject = await subjectRepository.findByCode(data.code);

        if (existingSubject) {
            throw new AppError(409, "Kode mata pelajaran sudah digunakan");
        }
    }

    return subjectRepository.update(id, data);
};

export const updateStatus = async (id: string) => {
    const subject = await subjectRepository.findById(id);

    if (!subject) { 
        throw new AppError(404, "Mata pelajaran tidak ditemukan");
    }

    return subjectRepository.update(id, {
        isActive: !subject.isActive,
    });
};