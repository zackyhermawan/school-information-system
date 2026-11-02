import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as userController from "./user.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import uploadExcel from "../../middlewares/upload-excel.middleware";

const router = Router();

router.use(authenticate, authorize(UserRole.ADMIN));

router.post("/principals", userController.createPrincipal);
router.post("/teachers", userController.createTeacher);
router.post("/students", userController.createStudent);
router.post("/parents", userController.createParent);

router.post("/parents/:parentId/students", userController.createParentStudent);
router.get("/parents/:parentId/students", userController.findChildrenByParentId);
router.get("/students/:studentId/guardians", userController.findGuardiansByStudentId);
router.patch("/parents/:parentId/students/:studentId", userController.updateParentStudent);
router.delete("/parents/:parentId/students/:studentId", userController.deleteParentStudent);
router.post(
    "/import-students",
    uploadExcel.single("file"),
    userController.importStudents,
);

router.get("/", userController.findAll);
router.get("/:id", userController.findById);

router.patch("/:id", userController.update);
router.patch("/:id/reset-password", userController.resetUserPassword);
router.patch("/:id/status", userController.updateStatus);
router.patch("/:id/profile", userController.updateTeacherProfile);
router.patch("/:id/student-profile", userController.updateStudentProfile);
router.patch("/:id/parent-profile", userController.updateParentProfile);

export default router;