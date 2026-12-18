import { Router } from "express";
import * as submissionController from "./submission.controller"
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";
import { uploadFiles } from "../../middlewares/file-upload.middleware";

const router = Router()

router.use(authenticate)

router.put('/me', authorize(UserRole.STUDENT), uploadFiles('files', 20), submissionController.handleUpsertSubmission);
router.get('/student/:assignmentId', authorize(UserRole.STUDENT), submissionController.handleGetMySubmission);
router.get('/:assignmentId', authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), submissionController.handleGetSubmissionsByAssignment);

export default router