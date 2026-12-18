import { Router } from "express";
import { UserRole } from "@prisma/client";
import * as userController from "./user.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import uploadExcel from "../../middlewares/upload-excel.middleware";

const router = Router();

router.use(authenticate);

// router.post("/principals", userController.createPrincipal);
router.post("/teachers", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.createTeacher);
router.post("/students", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.createStudent);
router.post("/parents", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.createParent);

router.get("/students", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.findStudents);
router.get("/students/dropdown", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.findStudentsForDropdown);
router.get("/parents", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.findParents);
router.get("/teachers", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.findTeachers);
router.get("/teachers/dropdown", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.findTeachersForDropdown);

router.delete("/parents/:parentStudentId/students", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.deleteParentStudent);
router.get("/parents/:parentId/students", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.PARENT), userController.findChildrenByParentId);
router.get('/parents/:parentStudentId/parent/student', authorize(UserRole.ADMIN, UserRole.STUDENT), userController.findParentStudentById)
router.get("/students/:studentId/guardians", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.findGuardiansByStudentId);
router.patch("/parents/:parentId/students/:studentId", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.updateParentStudent);
router.post("/parents/students", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.createParentStudent);
router.post("/import-students", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), uploadExcel.single("file"), userController.importStudents);

router.patch("/change-email", authorize(UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT), userController.changeEmail);

router.patch("/profile", authorize(UserRole.TEACHER), userController.updateTeacherProfile);
router.patch("/student-profile", authorize(UserRole.STUDENT), userController.updateStudentProfile);
router.patch("/parent-profile", authorize(UserRole.PARENT), userController.updateParentProfile);

router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT), userController.findById);
router.patch("/:id/update-teacher", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.updateTeacher);
router.patch("/:id/update-student", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.updateStudent);
router.patch("/:id/update-parent", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.updateParent);
router.patch("/:id/reset-password", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.resetUserPassword);
router.patch("/:id/status", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), userController.updateStatus);

export default router;