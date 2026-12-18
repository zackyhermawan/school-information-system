import * as submissionRepository from "./submission.repository"
import * as assignmentRepository from "../assignment/assignment.repository"
import { AppError } from "../../utils/app-error";
import { saveUploadedFiles, validateFiles } from "../../services/storage.service";
import { UserRole } from "@prisma/client";

export const upsertSubmission = async (assignmentId: string, userId: string, files: Express.Multer.File[]) => {
    if (!files || files.length === 0) {
        throw new AppError(400, 'Minimal 1 file tugas wajib diunggah.');
    }

    const assignment = await assignmentRepository.findById(assignmentId);
    if (!assignment) {
        throw new AppError(404, 'Tugas tidak ditemukan.');
    }

    if (assignment.status === 'DRAFT') {
        throw new AppError(403, 'Tugas belum dibuka.');
    }

    if (assignment.status === 'CLOSED') {
        throw new AppError(403, 'Tugas sudah ditutup.');
    }

    if (new Date() > assignment.deadline) {
        throw new AppError(403, 'Deadline pengumpulan tugas sudah lewat.');
    }

    const classGroupId = assignment.teachingAssignment.classGroupId
    if (!classGroupId) {
        throw new AppError(400, 'Kelas pada tugas ini tidak valid')
    }

    const enrollment = await assignmentRepository.findStudentAndClassGroup(userId, classGroupId);
    if (!enrollment) {
        throw new AppError(404, 'Anda tidak terdaftar di kelas untuk tugas ini.');
    }

    const existing = await submissionRepository.findByAssignmentAndEnrollment(assignmentId, enrollment.id);
    if (existing?.reviewedAt) {
        throw new AppError(409, 'Pengumpulan tugas sudah diperiksa dan tidak dapat diubah.');
    }

    validateFiles(files, {
        allowedFileTypes: assignment.allowedFileTypes,
        maxFileSize: assignment.maxFileSize,
        maxFiles: assignment.maxFiles,
    })

    const savedFiles = await saveUploadedFiles(files, 'submissions')

    return submissionRepository.upsertSubmissionRecord(assignmentId, enrollment.id, savedFiles);
};

export const getSubmissionsByAssignmentId = async (userId: string, assignmentId: string) => {
  const assignment = await assignmentRepository.findById(assignmentId);
  if (!assignment) {
    throw new AppError(404, 'Tugas tidak ditemukan.');
  }

  if (assignment.status === "DRAFT") {
    throw new AppError(403, 'Anda tidak dapat melihat tugas karena statusnya draft')
  }

  const isEnrolled = await assignmentRepository.findStudentAndClassGroup(userId, assignment.teachingAssignment.classGroupId)

  if (!isEnrolled) {
    throw new AppError(403, 'Anda tidak terdaftar di kelas ini.');
  }

  const submission = await submissionRepository.findByAssignmentAndEnrollment(assignmentId, isEnrolled.id);
  if (!submission) {
    throw new AppError(404, 'Belum ada pengumpulan tugas.');
  }

  return submission;
};

export const getSubmissionByAssignment = async (userId: string, role: UserRole, assignmentId: string) => {
    const assignment = await assignmentRepository.findById(assignmentId)
    if (!assignment) {
        throw new AppError(404, 'Tugas tidak ditemukan')
    }

    const isPrivileged = role === UserRole.ADMIN || role === UserRole.PRINCIPAL;
    const teacher = assignment.teachingAssignment?.teacher?.userId;

    if (!isPrivileged && (role !== UserRole.TEACHER || teacher !== userId)) {
        throw new AppError(403, 'Anda tidak berhak melihat daftar pengumpulan tugas ini');
    }

    return submissionRepository.findManyByAssignment(assignmentId);
}