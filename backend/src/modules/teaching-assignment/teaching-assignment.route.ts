import { Router } from "express";
import * as assignmentController from "./teaching-assignment.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";

const router = Router();

router.use(authenticate)

router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), assignmentController.create);
router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), assignmentController.findAll);
router.get("/:classGroupId/teachers", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), assignmentController.findByClassGroupId);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), assignmentController.findById);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), assignmentController.update);
router.delete("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), assignmentController.remove);

export default router;