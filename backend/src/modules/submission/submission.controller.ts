import { RequestHandler } from "express";
import * as submissionService from "./submission.service"
import { assignmentIdSchema, upsertSubmissionSchema } from "./submission.validation";
import { UserRole } from "@prisma/client";

export const handleUpsertSubmission: RequestHandler = async (req, res, next) => {
  try {
    const validation = upsertSubmissionSchema.parse(req.body);
    const files = (req.files as Express.Multer.File[]) ?? [];

    const data = await submissionService.upsertSubmission(validation.assignmentId, req.user?.userId as string, files);

    return res.status(200).json({
      success: true,
      message: 'Pengumpulan tugas berhasil disimpan.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetMySubmission: RequestHandler = async (req, res, next) => {
  try {
    const data = await submissionService.getSubmissionsByAssignmentId(req.user?.userId as string, req.params.assignmentId as string);
    return res.status(200).json({
        success: true,
        message: 'Berhasil mengambil data pengumpulan tugas',
        data
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetSubmissionsByAssignment: RequestHandler = async (req, res, next) => {
  try {
    const { assignmentId } = assignmentIdSchema.parse(req.params)
    const data = await submissionService.getSubmissionByAssignment(req.user?.userId as string, req.user?.role as UserRole, assignmentId);
    return res.status(200).json({
        success: true,
        message: 'Berhasil mengambil data pengumpulan tugas',
        data
    });
  } catch (err) {
    return next(err);
  }
};