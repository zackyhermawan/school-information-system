import { BulkEnrollmentInput, CreateEnrollmentInput, EnrollmentQueryInput } from "./enrollment.validation";
import * as enrollmentRepository from "./enrollment.repository";
import * as classGroupRepository from "../class-group/class-group.repository";
import * as academicRepository from "../academic-year/academic-year.repository";
import { AppError } from "../../utils/app-error";

export const findAll = async (classGroupId: string) => {
    const classGroup = await classGroupRepository.findById(classGroupId)

    if(!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan")
    }

    return enrollmentRepository.findAll(classGroupId)
};

export const findUnsignedStudents = async (academicYearId: string, search?: string) => {
    return enrollmentRepository.findUnsignedStudents(academicYearId, search)
}

export const findById = async (id: string) => {
    const enrollment = await enrollmentRepository.findById(id);

    if (!enrollment) {
        throw new AppError(404, "Pendaftaran siswa tidak ditemukan");
    }

    return enrollment;
};

export const create = async (data: CreateEnrollmentInput) => {
    const classGroup = await classGroupRepository.findById(data.classGroupId);

    if (!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan");
    }

    const student = await enrollmentRepository.findByStudentId(data.studentId);

    if (!student) {
        throw new AppError(404, "Siswa tidak ditemukan");
    }

    const existingEnrollment = await enrollmentRepository.findStudentAndAcademicYear(data.studentId, classGroup.academicYearId);

    if (existingEnrollment) {
        throw new AppError(409, "Siswa sudah terdaftar di kelas pada tahun ajaran ini");
    }

    return enrollmentRepository.create(data);
}

export const createMany = async (data: BulkEnrollmentInput) => {
    const classGroup = await classGroupRepository.findById(data.classGroupId);

    if (!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan");
    }

    const student = await enrollmentRepository.findByStudentId(data.studentIds[0]);

    if (!student) {
        throw new AppError(404, "Siswa tidak ditemukan");
    }

    const result = await enrollmentRepository.createMany(data.studentIds, data.classGroupId);

    return {
        count: result.count,
    }
}

export const transferEnrollment = async (id: string, newClassGroupId: string) => {
    const enrollment = await enrollmentRepository.findById(id);

    if (!enrollment) {
        throw new AppError(404, "Pendaftaran siswa tidak ditemukan");
    }

    const newClassGroup = await classGroupRepository.findById(newClassGroupId);

    if (!newClassGroup) {
        throw new AppError(404, "Kelas tujuan tidak ditemukan");
    }

    return enrollmentRepository.transferClass(id, newClassGroupId);
}

export const remove = async (id: string) => {
    const enrollment = await enrollmentRepository.findById(id);

    if (!enrollment) {
        throw new AppError(404, "Pendaftaran siswa tidak ditemukan");
    }

    return enrollmentRepository.remove(id);
}
