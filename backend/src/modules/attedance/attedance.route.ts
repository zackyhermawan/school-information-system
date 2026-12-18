
import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as attendanceController from "./attedance.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const router = Router();

router.use(authenticate)

router.post("/", authorize(UserRole.TEACHER), attendanceController.create);
router.get("/history", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), attendanceController.findAllHistory);
router.get("/summary", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), attendanceController.findAttendanceSummary);
router.get("/my/subjects", authorize(UserRole.STUDENT), attendanceController.getMySubjects);
router.get("/my/subjects/:teachingAssignmentId", authorize(UserRole.STUDENT), attendanceController.getMySubjectHistory);
router.get("/children/:studentId/subjects", authorize(UserRole.PARENT), attendanceController.getChildSubjects);
router.get("/children/:studentId/subjects/:teachingAssignmentId", authorize(UserRole.PARENT), attendanceController.getChildSubjectHistory);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER), attendanceController.findSessionById);
router.put("/:id",  authorize(UserRole.TEACHER), attendanceController.updateAttendance);

export default router;
