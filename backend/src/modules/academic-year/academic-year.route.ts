import { Router } from "express";
import * as academicYearController from "./academic-year.controller";
import * as semesterController from "../semester/semester.controller";
import * as classGroupController from "../class-group/class-group.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate, requirePasswordChanged, authorize(UserRole.ADMIN))

router.post("/", academicYearController.create);
router.get("/", academicYearController.findAll);
router.post("/:academicYearId/semesters", semesterController.create);
router.post("/:academicYearId/classes", classGroupController.create);
router.get("/:id", academicYearController.findById);
router.patch("/:id", academicYearController.update);
router.patch("/:id/activate", academicYearController.activate);

export default router;
