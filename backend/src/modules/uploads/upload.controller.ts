import { Router, Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { prisma } from '../../config/database';
import { config } from '../../config';
import { authenticate } from '../../middleware/auth';
import { upload } from '../../middleware/upload';
import { successResponse, paginatedResponse } from '../../shared/utils/logger';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

router.post(
  '/',
  authenticate,
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new AppError('No file uploaded', 400);
      }

      const fileRecord = await prisma.upload.create({
        data: {
          filename: req.file.filename,
          original: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          path: req.file.path,
          userId: req.user!.id,
        },
      });

      successResponse(res, fileRecord, 'File uploaded successfully', 201);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || config.pagination.defaultPage;
      const limit =
        parseInt(req.query.limit as string) || config.pagination.defaultLimit;

      const [uploads, total] = await prisma.$transaction([
        prisma.upload.findMany({
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.upload.count(),
      ]);

      paginatedResponse(res, uploads, total, page, limit);
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:filename',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { filename } = req.params;

      const uploadRecord = await prisma.upload.findFirst({
        where: { filename },
      });

      if (!uploadRecord) {
        throw new AppError('File not found', 404);
      }

      const filePath = path.resolve(uploadRecord.path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await prisma.upload.delete({ where: { id: uploadRecord.id } });

      successResponse(res, null, 'File deleted successfully');
    } catch (err) {
      next(err);
    }
  },
);

export default router;
