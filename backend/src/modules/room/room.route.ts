import { Router } from "express";
import * as roomController from "./room.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";

const router = Router();

router.use(authenticate);

router.get("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), roomController.getRooms);
router.get("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), roomController.getRoomById);
router.post("/", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), roomController.createRoom);
router.patch("/:id", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), roomController.updateRoom);
router.patch("/:id/status", authorize(UserRole.ADMIN, UserRole.PRINCIPAL), roomController.updateRoomStatus);

export default router;