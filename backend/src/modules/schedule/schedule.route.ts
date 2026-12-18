import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as scheduleController from "./schedule.controller"
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate);

router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), scheduleController.create);
router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), scheduleController.findScheduleByClass);
router.get("/teacher/today", authenticate, authorize(UserRole.TEACHER), scheduleController.findTeacherTodaySchedule);
router.get("/my-teaching-schedule", authenticate, authorize(UserRole.TEACHER), scheduleController.findMyTeachingSchedule);
router.get("/my-student-schedule", authenticate, authorize(UserRole.STUDENT), scheduleController.findMyStudentSchedule);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), scheduleController.findById);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), scheduleController.update);
router.delete("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), scheduleController.remove);

export default router;