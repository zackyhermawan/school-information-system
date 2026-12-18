import { Router } from "express";
import * as subjectController from "./subject.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate)

router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), subjectController.getSubjects);
router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), subjectController.createSubject);
router.get('/teacher/my-subjects', authenticate, authorize('TEACHER'), subjectController.getMySubjects);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), subjectController.getSubjectById);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), subjectController.updateSubject);
router.patch("/:id/status", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), subjectController.updateSubjectStatus);

export default router;