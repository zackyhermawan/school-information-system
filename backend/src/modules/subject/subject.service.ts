import * as subjectRepository from "./subject.repository";
import { CreateSubjectInput, UpdateSubjectInput, SubjectQueryInput } from "./subject.validation";
import { AppError } from "../../utils/app-error";
import * as academicYearRepository from "../academic-year/academic-year.repository";

export const findAll = async (query: SubjectQueryInput) => {
    const { search, isActive } = query;

    const where = {
        ...(search && {
            OR: [
                { code: { contains: search, mode: "insensitive" as const } },
                { name: { contains: search, mode: "insensitive" as const } },
            ],
        }),
        ...(isActive !== undefined && { isActive }),
    };

    return subjectRepository.findMany(where)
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

    return subjectRepository.updateStatus(id)
};

export const findMySubjects = async (userId: string, academicYearId?: string) => {
  if (academicYearId) {
    const academicYear = await academicYearRepository.findById(academicYearId);

    if (!academicYear) {
      throw new AppError(404, 'Tahun ajaran tidak ditemukan');
    }
  }

  return subjectRepository.findMySubjects(userId, academicYearId);
};