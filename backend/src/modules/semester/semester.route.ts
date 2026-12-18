import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as semesterController from "./semester.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate);

router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), semesterController.create);
router.get("/:academicYearId/academic", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT), semesterController.findAll);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), semesterController.findById);
router.patch("/:id/activate", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), semesterController.activate);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), semesterController.update);

export default router;