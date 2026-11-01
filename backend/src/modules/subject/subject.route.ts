import { Router } from "express";
import * as subjectController from "./subject.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate, requirePasswordChanged, authorize(UserRole.ADMIN));

router.get("/", subjectController.getSubjects);
router.post("/", subjectController.createSubject);
router.get("/:id", subjectController.getSubjectById);
router.patch("/:id", subjectController.updateSubject);
router.patch("/:id/status", subjectController.updateSubjectStatus);

export default router;