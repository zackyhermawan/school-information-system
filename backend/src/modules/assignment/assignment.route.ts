// src/routes/assignment.routes.ts
import { Router } from 'express';
import * as assignmentController from "./assignment.controller"
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { UserRole } from '@prisma/client';
import { uploadFiles } from '../../middlewares/file-upload.middleware';

export const router = Router();

router.use(authenticate)

router.post('/', authorize(UserRole.TEACHER), assignmentController.handleCreateAssignment);
router.get('/teaching-assignment/:teachingAssignmentId', authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), assignmentController.handleGetAssignmentsByTeaching);
router.post('/attachment', authorize(UserRole.TEACHER), uploadFiles('files', 20), assignmentController.handleUploadAssignmentAttachments);
router.get('/attachment/:assignmentId', authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT), assignmentController.handleGetAssignmentAttachments);
router.delete('/attachment/:attachmentId', authorize(UserRole.TEACHER), assignmentController.handleDeleteAssignmentAttachment);
router.get('/student/:teachingAssignmentId', authorize(UserRole.STUDENT), assignmentController.handleGetAssignmentForStudent);
router.get('/children/:studentId/teaching-assignments/:teachingAssignmentId/assignments', authorize(UserRole.PARENT), assignmentController.handleGetParentChildAssignments);
router.get('/children/:studentId/teaching-assignments/:assignmentId/attachments', authorize(UserRole.PARENT), assignmentController.handleGetParentChildAssignmentAttachments);
router.get('/:id', authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), assignmentController.handleGetAssignment);
router.patch('/:id', authorize(UserRole.TEACHER), assignmentController.handleUpdateAssignment);
router.delete('/:id', authorize(UserRole.TEACHER), assignmentController.handleDeleteAssignment);
router.patch('/:id/status', authorize(UserRole.TEACHER), assignmentController.updateStatus);

export default router