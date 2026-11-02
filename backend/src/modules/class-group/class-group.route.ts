import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as classGroupController from "./class-group.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate, requirePasswordChanged, authorize(UserRole.ADMIN));

router.get("/", classGroupController.findAll);
router.post("/:academicYearId", classGroupController.create);
router.get("/:id", classGroupController.findById);
router.patch("/:id", classGroupController.update);

export default router;