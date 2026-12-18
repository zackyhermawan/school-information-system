import { RequestHandler } from "express";
import { createAssignmentSchema, idAssignmentSchema, idAttachmentSchema, idSchema, idStudentSchema, idTeachingAssignmentSchema, updateAssignmentSchema, updateStatusAssignmentSchema, uploadAssignmentAttachmentsSchema } from "./assignment.valitaion";
import * as assignmentService from "./assignment.service"
import { idParamSchema } from "../user/user.validation";
import { UserRole } from "@prisma/client";

export const handleCreateAssignment: RequestHandler = async (req, res, next) => {
  try {
    const validation = createAssignmentSchema.parse(req.body);

    const data = await assignmentService.createAssignment(req.user?.userId as string, validation);
    return res.status(201).json({
      success: true,
      message: 'Tugas berhasil dibuat.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetAssignment: RequestHandler = async (req, res, next) => {
  try {
    const params = idSchema.parse(req.params)
    const data = await assignmentService.getAssignmentDetail(req.user?.userId as string, req.user?.role as UserRole, params.id);
    return res.status(200).json({ 
        success: true, 
        message: "Tugas berhasil diambil",
        data 
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetAssignmentsByTeaching: RequestHandler = async (req, res, next) => {
  try {
    const params = idTeachingAssignmentSchema.parse(req.params)
    const data = await assignmentService.getAssignmentsByTeaching(req.user?.userId as string, req.user?.role as UserRole, params.teachingAssignmentId);
    return res.status(200).json({
        success: true, 
        message: "Tugas berhasil diambil",
        data 
    });
  } catch (err) {
    return next(err);
  }
};

export const handleUpdateAssignment: RequestHandler = async (req, res, next) => {
  try {
    const params = idSchema.parse(req.params)
    const validation = updateAssignmentSchema.parse(req.body);

    const data = await assignmentService.updateAssignment(req.user?.userId as string, params.id, validation);
    return res.status(200).json({
      success: true,
      message: 'Tugas berhasil diperbarui.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};

export const updateStatus: RequestHandler = async (req, res, next) => {
  try {
    const params = idSchema.parse(req.params)
    const validation = updateStatusAssignmentSchema.parse(req.body);

    const data = await assignmentService.updateStatus(params.id, validation.status, req.user?.userId as string);
    return res.status(200).json({
      success: true,
      message: 'Tugas berhasil diperbarui.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};

export const handleDeleteAssignment: RequestHandler = async (req, res, next) => {
  try {
    const params = idSchema.parse(req.params)
    await assignmentService.deleteAssignment(req.user?.userId as string, params.id);
    return res.status(200).json({
      success: true,
      message: 'Tugas berhasil dihapus.',
      data: null
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetAssignmentAttachments: RequestHandler = async (req, res, next) => {
  try {
    const params = idAssignmentSchema.parse(req.params);
    const data = await assignmentService.getAssignmentAttachments(req.user?.userId as string, req.user?.role as string, params.assignmentId);
    return res.status(200).json({ 
      success: true,
      message: 'Lampiran tugas berhasil diambil', 
      data
    });
  } catch (err) {
    return next(err);
  }
};

export const handleUploadAssignmentAttachments: RequestHandler = async (req, res, next) => {
  try {
    const validation = uploadAssignmentAttachmentsSchema.parse(req.body);
    const files = (req.files as Express.Multer.File[]) ?? [];
    const data = await assignmentService.addAssignmentAttachments(validation.assignmentId, files);

    return res.status(201).json({
      success: true,
      message: 'Lampiran tugas berhasil diupload.',
      data,
    });
  } catch (err) {
    return next(err);
  }
};

export const handleDeleteAssignmentAttachment: RequestHandler = async (req, res, next) => {
  try {
    const params = idAttachmentSchema.parse(req.params);

    await assignmentService.removeAssignmentAttachment(req.user?.userId as string, params.attachmentId);

    return res.status(200).json({
      success: true,
      message: 'Lampiran tugas berhasil dihapus.',
      data: null
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetAssignmentForStudent: RequestHandler = async (req, res, next) => {
  try {
    const params = idTeachingAssignmentSchema.parse(req.params)
    const data = await assignmentService.getStudentAssignments(req.user?.userId as string, params.teachingAssignmentId);
    return res.status(200).json({ 
        success: true, 
        message: "Tugas berhasil diambil",
        data 
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetParentChildAssignments: RequestHandler = async (req, res, next) => {
  try {
    const params1 = idStudentSchema.parse(req.params)
    const params2 = idTeachingAssignmentSchema.parse(req.params)
    const data = await assignmentService.getParentChildAssignments(req.user?.userId as string, params1.studentId, params2.teachingAssignmentId);
    return res.status(200).json({ 
        success: true, 
        message: "Tugas berhasil diambil",
        data 
    });
  } catch (err) {
    return next(err);
  }
};

export const handleGetParentChildAssignmentAttachments: RequestHandler = async (req, res, next) => {
  try {
    const params1 = idStudentSchema.parse(req.params)
    const params2 = idAssignmentSchema.parse(req.params)
    const data = await assignmentService.getParentChildAssignmentAttachments(req.user?.userId as string, params1.studentId, params2.assignmentId);
    return res.status(200).json({ 
      success: true,
      message: 'Lampiran tugas berhasil diambil', 
      data
    });
  } catch (err) {
    return next(err);
  }
};