import { Router } from "express";
import * as authController from "./auth.controller";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/login", authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.post("/change-password", authenticate, authController.changePassword);

router.get("/me", authenticate, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Authenticated user",
        data: req.user,
    });
});

export default router;
