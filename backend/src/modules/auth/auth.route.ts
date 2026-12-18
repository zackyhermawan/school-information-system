import { Router } from "express";
import * as authController from "./auth.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { verifyOrigin } from "../../middlewares/verify-origin.middleware";
import { UserRole } from "@prisma/client";

const router = Router();

router.post("/login", verifyOrigin, authController.login);
router.post("/refresh", verifyOrigin, authController.refresh);
router.post("/logout", verifyOrigin, authController.logout);
router.post("/change-password", authenticate, authorize(UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT), authController.changePassword);
router.get("/me", authenticate, authController.currentUser);

export default router;
