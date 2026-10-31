import { Request, Response, NextFunction, RequestHandler } from "express";
import { verifyAccessToken } from "../utils/token";
import { UserRole } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: UserRole;
      };
    }
  }
}

export const authenticate: RequestHandler = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Autentikasi diperlukan",
        });
    }

    try {
        const token = authorization.split(" ")[1];
        const payload = verifyAccessToken(token);

        if (typeof payload === "string" || !payload.sub) {
            return res.status(401).json({
                success: false,
                message: "Akses token tidak valid",
            });
        }

        req.user = {
            userId: payload.sub,
            role: payload.role as UserRole,
        };

        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Akses token tidak valid atau sudah kadaluarsa",
        });
    }
};

export const authorize = (...roles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Anda tidak dapat mengakses halaman ini",
            });
        }

        next();
    };
};
