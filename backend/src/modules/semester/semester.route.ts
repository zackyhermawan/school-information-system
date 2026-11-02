import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as semesterController from "./semester.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate, requirePasswordChanged, authorize(UserRole.ADMIN));

router.get("/", semesterController.findAll);
router.post("/:academicYearId", semesterController.create);
router.patch("/:id/activate", semesterController.activate);
router.patch("/:id", semesterController.update);

export default router;