import { Router } from "express";
import * as academicYearController from "./academic-year.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";

const router = Router();

router.use(authenticate)

router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), academicYearController.create);
router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), academicYearController.findAll);
router.get("/active", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT), academicYearController.findActiveAcademicYear);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), academicYearController.findById);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), academicYearController.update);
router.patch("/:id/activate", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), academicYearController.activate);

export default router;
