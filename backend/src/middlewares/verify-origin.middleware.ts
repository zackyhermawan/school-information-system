import { RequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const verifyOrigin: RequestHandler = (req, _res, next) => {
    const origin = req.get("origin");
    const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

    if (!origin || origin !== allowedOrigin) {
        return next(new AppError(403, "Origin tidak diizinkan"));
    }

    next();
};
