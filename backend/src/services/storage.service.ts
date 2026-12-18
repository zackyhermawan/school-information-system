import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { AppError } from '../utils/app-error';

export type SavedAttachment = {
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
};

type FileRules = {
  allowedFileTypes: string[];
  maxFileSize: number;
  maxFiles: number;
};

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

export const validateFiles = (files: Express.Multer.File[], rules: FileRules) => {
  if (!files || files.length === 0) {
    throw new AppError(400, 'Minimal lampirkan 1 file.');
  }

  if (files.length > rules.maxFiles) {
    throw new AppError(400, `Jumlah file melebihi batas (${rules.maxFiles} file).`);
  }

  const allowed = rules.allowedFileTypes.map((t) => t.trim().toLowerCase());

  for (const file of files) {
    if (file.size <= 0 || file.size > rules.maxFileSize) {
      throw new AppError(400, `Ukuran file "${file.originalname}" melebihi batas.`);
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype.toLowerCase();

    const isAllowed = allowed.some((rule) => {
      if (rule.includes('/')) return mime === rule;
      const cleanExt = rule.startsWith('.') ? rule : `.${rule}`;
      return ext === cleanExt;
    });

    if (!isAllowed) {
      throw new AppError(400, `Tipe file "${file.originalname}" tidak diizinkan.`);
    }
  }
};

export const saveUploadedFiles = async (files: Express.Multer.File[], folder: 'assignments' | 'submissions'): Promise<SavedAttachment[]> => {
  const targetDir = path.join(UPLOAD_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });

  const result: SavedAttachment[] = [];

  for (const file of files) {
    const ext = path.extname(file.originalname).toLowerCase();
    const storedName = `${crypto.randomUUID()}${ext}`;
    const fullPath = path.join(targetDir, storedName);

    await fs.writeFile(fullPath, file.buffer);

    result.push({
      fileName: file.originalname,
      fileUrl: `/uploads/${folder}/${storedName}`,
      mimeType: file.mimetype,
      fileSize: file.size,
    });
  }

  return result;
};

export const removeFilesByUrls = async (urls: string[]) => {
  for (const url of urls) {
    if (!url.startsWith('/uploads/')) continue;
    const relPath = url.replace(/^\/uploads\//, '');
    const fullPath = path.resolve(UPLOAD_ROOT, relPath);
    if (!fullPath.startsWith(UPLOAD_ROOT)) continue;

    try {
      await fs.unlink(fullPath);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    }
  }
};