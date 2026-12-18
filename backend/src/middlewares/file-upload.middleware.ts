// src/middlewares/file-upload.middleware.ts
import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 20,
  },
});

export const uploadFiles = (fieldName = 'files', maxCount = 20) => {
  return (req: Request, res: Response, next: NextFunction) => {
    upload.array(fieldName, maxCount)(req, res, (err: unknown) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        return next(new AppError(400, `Upload gagal: ${err.message}`));
      }
      return next(err);
    });
  };
};