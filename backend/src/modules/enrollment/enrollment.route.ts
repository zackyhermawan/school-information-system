import { Router } from "express";
import * as enrollmentController from "./enrollment.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";

const router = Router();

router.use(authenticate)

router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), enrollmentController.create);
router.get("/:classGroupId", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), enrollmentController.findAll);
router.get("/:academicYearId/unassigned", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), enrollmentController.findUnsignedStudents);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), enrollmentController.findById);
router.post("/bulk", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), enrollmentController.createMany);
router.patch("/:id/transfer", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), enrollmentController.transferEnrollment);
router.delete("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), enrollmentController.remove);

export default router;