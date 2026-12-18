import { AssignmentQueryInput, CreateAssignmentInput, UpdateAssignmentInput } from "./assignment.valitaion";
import { AppError } from "../../utils/app-error";
import * as teachingAssignmentRepository from "../teaching-assignment/teaching-assignment.repository"
import * as assignmentRepository from "./assignment.repository"
import { AssignmentStatus, UserRole } from "@prisma/client";
import { removeFilesByUrls, saveUploadedFiles, validateFiles } from "../../services/storage.service";

export const createAssignment = async (userId: string, data: CreateAssignmentInput) => {
  const teachingAssignment = await teachingAssignmentRepository.findById(data.teachingAssignmentId ?? "");

  if (!teachingAssignment) {
    throw new AppError(404, 'Penugasan mengajar tidak ditemukan.');
  }

  if (teachingAssignment.teacher?.userId !== userId) {
    throw new AppError(403, 'Anda tidak berhak membuat tugas untuk penugasan mengajar ini.');
  }

  if (!teachingAssignment.classGroup.academicYear.isActive) {
    throw new AppError(400, "Anda tidak dapat membuat tugas, karena tahun akademik kelas ini tidak aktif")
  }

  return assignmentRepository.createAssignment({
    ...data,
    teachingAssignmentId: teachingAssignment.id,
  });
};

export const getAssignmentDetail = async (userId: string, role: UserRole, id: string) => {
  const assignment = await assignmentRepository.findById(id);
  if (!assignment) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  if (role === UserRole.TEACHER) {
    const teacherUserId = assignment.teachingAssignment?.teacher?.userId;
    if (teacherUserId !== userId) {
      throw new AppError(403, 'Anda tidak berhak mengakses halaman ini.');
    }
  }

  return assignment;
};

export const getAssignmentsByTeaching = async (userId: string, role: UserRole, teachingAssignmentId: string) => {
  const teachingAssignment = await teachingAssignmentRepository.findById(teachingAssignmentId);
  if (!teachingAssignment) {
    throw new AppError(404, 'Penugasan mengajar tidak ditemukan.');
  }

  if (role === UserRole.TEACHER) {
    if (teachingAssignment.teacher?.userId !== userId) {
      throw new AppError(403, 'Anda tidak berhak melihat tugas dari penugasan mengajar ini.');
    }
  }

  return assignmentRepository.findManyByTeachingAssignment(teachingAssignmentId);
};

export const updateAssignment = async (userId: string, id: string, data: UpdateAssignmentInput) => {
  const existing = await assignmentRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  const teacher = existing.teachingAssignment.teacher.userId

  if (teacher !== userId) {
    throw new AppError(403, 'Anda tidak berhak mengubah tugas ini')
  }

  return assignmentRepository.updateAssignment(id, data);
};

export const updateStatus = async (id: string, status: AssignmentStatus, userId: string) => {
  const assignment = await assignmentRepository.findById(id)
  if (!assignment) {
    throw new AppError(404, "Tugas tidak ditemukan")
  }

  const teacher = assignment.teachingAssignment.teacher.userId
  if (teacher !== userId) {
    throw new AppError(403, 'Anda tidak berhak mengubah tugas milik guru lain')
  }

  return assignmentRepository.updateStatus(id, status)
}

export const deleteAssignment = async (userId: string, id: string) => {
  const existing = await assignmentRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  const teacher = existing.teachingAssignment.teacher.userId

  if (teacher !== userId) {
    throw new AppError(403, 'Anda tidak berhak menghapus tugas ini')
  }

  if (existing.submissions.length > 0) {
    throw new AppError(400, 'Tugas tidak bisa dihapus karena sudah ada siswa yang mengumpulkan tugas')
  }

  const attachmentUrls = existing.attachments.map((item) => item.fileUrl)

  if (attachmentUrls.length > 0) {
    await removeFilesByUrls(attachmentUrls);
  }

  return assignmentRepository.remove(id)
};

export const getAssignmentAttachments = async (userId: string, role: string, assignmentId: string) => {
  const assignment = await assignmentRepository.findById(assignmentId);
  if (!assignment) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  if (role === UserRole.STUDENT) {
    if (assignment.status === 'DRAFT') {
      throw new AppError(403, 'Lampiran tugas belum dipublikasikan.');
    }

    const isEnrolled = await assignmentRepository.findStudentAndClassGroup(userId, assignment.teachingAssignment.classGroupId);

    if (!isEnrolled) {
      throw new AppError(403, 'Anda tidak berhak mengakses lampiran tugas ini.');
    }
  } else if (role === UserRole.TEACHER) {
    const teacherUserId = assignment.teachingAssignment.teacher.userId;
    if (teacherUserId !== userId) {
      throw new AppError(403, 'Anda tidak berhak mengakses halaman ini.');
    }
  }

  return assignmentRepository.findAssignmentAttachmentsByAssignmentId(assignmentId);
};

export const addAssignmentAttachments = async (assignmentId: string, files: Express.Multer.File[]) => {
  const assignment = await assignmentRepository.findById(assignmentId);
  if (!assignment) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  const currentCount = await assignmentRepository.countAssignmentAttachments(assignmentId);
  const remainingSlots = assignment.maxFiles - currentCount;

  if (remainingSlots <= 0) {
    throw new AppError(400, `Jumlah lampiran tugas sudah mencapai batas maksimal (${assignment.maxFiles} file).`);
  }

  validateFiles(files, {
    allowedFileTypes: assignment.allowedFileTypes,
    maxFileSize: assignment.maxFileSize,
    maxFiles: remainingSlots,
  });

  const savedFiles = await saveUploadedFiles(files, 'assignments');
  return assignmentRepository.createAssignmentAttachments(assignmentId, savedFiles);
};

export const removeAssignmentAttachment = async (userId: string, attachmentId: string) => {
  const attachment = await assignmentRepository.findAssignmentAttachmentById(attachmentId);
  if (!attachment) {
    throw new AppError(404, 'Lampiran tugas tidak ditemukan.');
  }

  const teacher = attachment.assignment.teachingAssignment.teacher.userId

  if (teacher !== userId) {
    throw new AppError(403, 'Anda tidak berhak menghapus lampiran ini')
  }

  await assignmentRepository.deleteAssignmentAttachmentById(attachmentId);
  await removeFilesByUrls([attachment.fileUrl]);

  return { deleted: true };
};

export const getStudentAssignments = async (userId: string, teachingAssignmentId: string) => {
  const teachingAssignment = await teachingAssignmentRepository.findById(teachingAssignmentId);

  if (!teachingAssignment) {
    throw new AppError(404, 'Penugasan mengajar tidak ditemukan.');
  }

  const isEnrolled = await assignmentRepository.findStudentAndClassGroup(userId, teachingAssignment.classGroupId);

  if (!isEnrolled) {
    throw new AppError(403, 'Anda tidak terdaftar di kelas ini.');
  }

  return assignmentRepository.findManyForStudent(teachingAssignmentId);
};

export const getParentChildAssignments = async (parentUserId: string, studentId: string, teachingAssignmentId: string) => {
  const teachingAssignment = await teachingAssignmentRepository.findById(teachingAssignmentId);

  if (!teachingAssignment) {
    throw new AppError(404, 'Penugasan mengajar tidak ditemukan.');
  }

  const childEnrollment = await assignmentRepository.findVerifiedChildEnrollment(parentUserId, studentId, teachingAssignment.classGroupId);

  if (!childEnrollment) {
    throw new AppError(403, 'Anda tidak memiliki akses untuk memantau tugas anak ini di kelas tersebut.');
  }

  return assignmentRepository.findManyForStudentWithSubmission(teachingAssignmentId, childEnrollment.id);
};

export const getParentChildAssignmentAttachments = async (parentUserId: string, studentId: string, assignmentId: string) => {
  const assignment = await assignmentRepository.findById(assignmentId);
  if (!assignment) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  if (assignment.status === 'DRAFT') {
    throw new AppError(403, 'Lampiran tugas belum dipublikasikan.');
  }

  const childEnrollment = await assignmentRepository.findVerifiedChildEnrollment(parentUserId, studentId, assignment.teachingAssignment.classGroupId);
  if (!childEnrollment) {
    throw new AppError(403, 'Anda tidak berhak mengakses lampiran tugas anak ini.');
  }

  return assignmentRepository.findAssignmentAttachmentsByAssignmentId(assignmentId);
};