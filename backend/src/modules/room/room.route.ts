import { Router } from "express";
import * as roomController from "./room.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { UserRole } from "@prisma/client";
import { requirePasswordChanged } from "../../middlewares/required-change-password.middleware";

const router = Router();

router.use(authenticate, requirePasswordChanged, authorize(UserRole.ADMIN));

router.get("/", roomController.getRooms);
router.get("/:id", roomController.getRoomById);
router.post("/", roomController.createRoom);
router.patch("/:id", roomController.updateRoom);
router.patch("/:id/status", roomController.updateRoomStatus);

export default router;