import { Router } from "express";
import * as enrollmentController from "./enrollment.controller";

const router = Router();

router.get("/", enrollmentController.findAll);
router.post("/", enrollmentController.create);
router.get("/unassigned", enrollmentController.findUnsignedStudents);
router.get("/:id", enrollmentController.findById);
router.post("/bulk", enrollmentController.createMany);
router.patch("/:id/transfer", enrollmentController.transferEnrollment);
router.delete("/:id", enrollmentController.remove);

export default router;