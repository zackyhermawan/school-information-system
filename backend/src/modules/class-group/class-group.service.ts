import { AppError } from "../../utils/app-error";
import * as academicYearRepository from "../academic-year/academic-year.repository";
import * as classGroupRepository from "./class-group.repository";
import { ClassGroupsQueryInput, CreateClassGroupInput, UpdateClassGroupInput } from "./class-group.validation";

const validateHomeroomTeacher = async (teacherId: string | null | undefined) => {
    if (teacherId === undefined || teacherId === null) {
        return;
    }

    const teacher = await classGroupRepository.findTeacherById(teacherId);

    if (!teacher) {
        throw new AppError(404, "Data guru tidak ditemukan");
    }

    if (!teacher.user.isActive) {
        throw new AppError(400, "Guru yang dipilih sedang tidak aktif");
    }

    if (teacher.user.role !== "TEACHER") {
        throw new AppError(400, "Akun yang dipilih bukan akun guru");
    }
};

export const create = async (data: CreateClassGroupInput) => {
    const academicYear = await academicYearRepository.findById(data.academicYearId);

    if (!academicYear) {
        throw new AppError(404, "Tahun ajaran tidak ditemukan");
    }

    const existing = await classGroupRepository.findByName(data.academicYearId, data.name);

    if (existing) {
        throw new AppError(409, "Nama kelas sudah digunakan pada tahun ajaran ini");
    }

    await validateHomeroomTeacher(data.homeroomTeacherId);

    return classGroupRepository.create(data);
};

export const findAll = async (query: ClassGroupsQueryInput) => {
    const { search, academicYearId, gradeLevel } = query;
    
    const where = {
        ...(search && {
            OR: [
                {
                    name: {
                        contains: search,
                        mode: "insensitive" as const
                    }
                },
                {
                    homeroomTeacher: {
                        user: {
                            name: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                    },
                },
            ]
        }),
        ...(academicYearId && {academicYearId}),
        ...(gradeLevel && {gradeLevel}),
    }

    return classGroupRepository.findAll(where)
};

export const findByAcademicYearId = async (academicYearId: string) => {
    return classGroupRepository.findByAcademicYear(academicYearId)
};

export const findById = async (id: string) => {
    const classGroup = await classGroupRepository.findById(id);

    if (!classGroup) {
        throw new AppError(404, "Data kelas tidak ditemukan");
    }

    return classGroup;
};

export const update = async (id: string, data: UpdateClassGroupInput) => {
    const classGroup = await classGroupRepository.findById(id);

    if (!classGroup) {
        throw new AppError(404, "Data kelas tidak ditemukan");
    }

    if (data.name && data.name !== classGroup.name) {
        const existing = await classGroupRepository.findByName(classGroup.academicYearId, data.name);

        if (existing) {
            throw new AppError(409, "Nama kelas sudah digunakan pada tahun ajaran ini");
        }
    }

    await validateHomeroomTeacher(data.homeroomTeacherId);

    if (data.capacity !== undefined && data.capacity !== null && data.capacity < classGroup._count.enrollments) {
        throw new AppError(400, "Kapasitas tidak boleh lebih kecil dari jumlah siswa yang terdaftar");
    }

    return classGroupRepository.update(id, data);
};

export const remove = async (id: string) => {
    const classGroup = await classGroupRepository.findById(id);

    if (!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan");
    }

    if (classGroup._count.enrollments || classGroup._count.teachingAssignments) {
        throw new AppError(400, "Data kelas tidak bisa dihapus, karena sudah ada guru dan siswa")
    }

    return classGroupRepository.remove(id)
}

export const findMyClassGroups = async (userId: string, academicYearId?: string) => {
    if(academicYearId) {
        const academicYear = await academicYearRepository.findById(academicYearId);
    
        if (!academicYear) {
            throw new AppError(404, "Tahun ajaran tidak ditemukan");
        }
    }

    return await classGroupRepository.findMyClassGroups(userId, academicYearId);
};