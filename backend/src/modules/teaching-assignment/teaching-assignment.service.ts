import { CreateTeachingAssignmentInput, TeachingAssignmentQueryInput, UpdateTeachingAssignmentInput } from "./teaching-assignment.validation";
import * as teachingAssignmentRepository from "./teaching-assignment.repository";
import * as userRepository from "../user/user.repository"
import * as subjectRepository from "../subject/subject.repository";
import * as classGroupRepository from "../class-group/class-group.repository";
import { AppError } from "../../utils/app-error";
import { UserRole } from "@prisma/client";

export const findAll = async (query: TeachingAssignmentQueryInput) => {
    const { teacherId, subjectId, classGroupId, academicYearId, page, limit } = query;

    const skip = (page - 1) * limit;

    const where = {
        ...teacherId && { teacherId },
        ...subjectId && { subjectId },
        ...classGroupId && { classGroupId },
        ...academicYearId && { academicYearId },
    }

    const [assignments, total] = await Promise.all([
        teachingAssignmentRepository.findAll(skip, limit, where),
        teachingAssignmentRepository.count(where)
    ]);

    return {
        data: assignments,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    }
}

export const findByid = async (id: string, userId: string, role: UserRole) => {
    const teachingAssignment = await teachingAssignmentRepository.findById(id);

    if(!teachingAssignment) {
        throw new AppError(404, "Penugasan guru tidak ditemukan");
    }

    if (role === UserRole.TEACHER && teachingAssignment.teacher?.userId !== userId) {
        throw new AppError(403, 'Anda tidak berhak melihat data ini.');
    }

    return {
        room: teachingAssignment.schedules[0]?.room.name ?? '-',
        ...teachingAssignment
    }
}

export const findByClassGroupId = async (classGroupId: string) => {
    const classGroup = await classGroupRepository.findById(classGroupId);

    if(!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan")
    }

    return teachingAssignmentRepository.findByClassGroupId(classGroupId)
}

export const create = async (data: CreateTeachingAssignmentInput) => {
    const teacher = await userRepository.findById(data.teacherId);

    if(!teacher) {
        throw new AppError(404, "Guru tidak ditemukan")
    }

    if(!teacher.isActive) {
        throw new AppError(400, "Guru sedang tidak aktif")
    }

    const teacherId = teacher.teacher?.id

    if (!teacherId) {
        throw new AppError(404, "Data guru tidak ditemukan")
    }

    const subject = await subjectRepository.findById(data.subjectId);

    if(!subject) {
        throw new AppError(404, "Mata pelajaran tidak ditemukan");
    }

    const classGroup = await classGroupRepository.findById(data.classGroupId)

    if(!classGroup) {
        throw new AppError(404, "Kelas tidak ditemukan")
    }

    const existingAssignment = await teachingAssignmentRepository.findDuplicateAssignment(teacherId, data.subjectId, data.classGroupId);

    if (existingAssignment) {
        throw new AppError(400, "Guru sudah ditugaskan untuk mata pelajaran, kelas, dan semester yang sama");
    }
    return teachingAssignmentRepository.create({...data, teacherId: teacherId})
}

export const update = async (id: string, data: UpdateTeachingAssignmentInput) => {
    const existingAssignment = await teachingAssignmentRepository.findById(id);
    if (!existingAssignment) {
        throw new AppError(404, "Data penugasan mengajar tidak ditemukan");
    }

    let teacherId = existingAssignment.teacherId;
    let subjectId = data.subjectId ?? existingAssignment.subjectId;
    let classGroupId = data.classGroupId ?? existingAssignment.classGroupId;

    if (data.teacherId) {
        const teacherUser = await userRepository.findById(data.teacherId);
        if (!teacherUser) {
            throw new AppError(404, "Guru tidak ditemukan");
        }
        if (!teacherUser.isActive) {
            throw new AppError(400, "Guru sedang tidak aktif");
        }
        const realTeacherId = teacherUser.teacher?.id;
        if (!realTeacherId) {
            throw new AppError(404, "Data guru tidak ditemukan")
        }
        teacherId = realTeacherId; 
    }

    if (data.subjectId) {
        const subject = await subjectRepository.findById(data.subjectId);
        if (!subject) {
            throw new AppError(404, "Mata pelajaran tidak ditemukan");
        }
    }

    if (data.classGroupId) {
        const classGroup = await classGroupRepository.findById(data.classGroupId);
        if (!classGroup) {
            throw new AppError(404, "Kelas tidak ditemukan");
        }
    }

    const existingAssignmentCheck = await teachingAssignmentRepository.findDuplicateAssignment(teacherId, subjectId,  classGroupId);

    if (existingAssignmentCheck && existingAssignmentCheck.id !== id) {
        throw new AppError(400, "Guru sudah ditugaskan untuk mata pelajaran, kelas, dan semester yang sama");
    }

    return teachingAssignmentRepository.update(
        id, 
        { 
            teacherId, 
            subjectId, 
            classGroupId 
        }
    );
};

export const remove = async (id: string) => {
    const teachingAssignment = await teachingAssignmentRepository.findById(id);

    if(!teachingAssignment) {
        throw new AppError(404, "Penugasan guru tidak ditemukan");
    }

    return teachingAssignmentRepository.remove(id)
}