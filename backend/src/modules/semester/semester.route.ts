import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as semesterController from "./semester.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate, requirePasswordChanged, authorize(UserRole.ADMIN));

router.get("/", semesterController.findAll);
router.patch("/:id", semesterController.update);
router.patch("/:id/activate", semesterController.activate);

export default router;