import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";
import * as timeSlotController from "./time-slot.controller"
import { UserRole } from "@prisma/client";

const router = Router();

router.use(authenticate);

router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), timeSlotController.findAll);
router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), timeSlotController.create);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), timeSlotController.findById);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), timeSlotController.update);
router.delete("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), timeSlotController.remove);

export default router;