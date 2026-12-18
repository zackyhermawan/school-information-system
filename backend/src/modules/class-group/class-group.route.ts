import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as classGroupController from "./class-group.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), classGroupController.findAll);
router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), classGroupController.create);
router.get("/teacher/my-class-groups", authorize(UserRole.TEACHER), classGroupController.getMyClassGroups);
router.get("/:academicYearId/academic", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), classGroupController.findByAcademicYearId);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), classGroupController.findById);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), classGroupController.update);
router.delete("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), classGroupController.remove);

export default router;