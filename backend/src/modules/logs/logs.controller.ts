import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { config } from '../../config';
import { authenticate, authorize } from '../../middleware/auth';
import { validate, paginationSchema } from '../../middleware/validate';
import { paginatedResponse } from '../../shared/utils/logger';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize('logs.view'),
  validate(paginationSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || config.pagination.defaultPage;
      const limit =
        parseInt(req.query.limit as string) || config.pagination.defaultLimit;

      const [logs, total] = await prisma.$transaction([
        prisma.activityLog.findMany({
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                username: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        }),
        prisma.activityLog.count(),
      ]);

      paginatedResponse(res, logs, total, page, limit);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
