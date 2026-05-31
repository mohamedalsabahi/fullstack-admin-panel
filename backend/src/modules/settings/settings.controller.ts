import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { successResponse } from '../../shared/utils/logger';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

const updateSettingsSchema = z.object({
  body: z.array(
    z.object({
      key: z.string().min(1),
      value: z.string().nullable().optional(),
    }),
  ),
});

const updateSettingSchema = z.object({
  body: z.object({
    value: z.string().nullable(),
  }),
  params: z.object({
    key: z.string().min(1),
  }),
});

router.get(
  '/',
  authenticate,
  authorize('settings.view'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const group = req.query.group as string | undefined;

      const where = group ? { group } : {};

      const settings = await prisma.setting.findMany({
        where,
        orderBy: { key: 'asc' },
      });

      successResponse(res, settings);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/grouped',
  authenticate,
  authorize('settings.view'),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const settings = await prisma.setting.findMany({
        orderBy: [{ group: 'asc' }, { key: 'asc' }],
      });

      const grouped = settings.reduce(
        (acc, setting) => {
          if (!acc[setting.group]) {
            acc[setting.group] = [];
          }
          acc[setting.group].push(setting);
          return acc;
        },
        {} as Record<string, typeof settings>,
      );

      successResponse(res, grouped);
    } catch (err) {
      next(err);
    }
  },
);

router.put(
  '/',
  authenticate,
  authorize('settings.edit'),
  validate(updateSettingsSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updates = req.body;

      const results = await prisma.$transaction(
        updates.map((update: { key: string; value?: string | null }) =>
          prisma.setting.upsert({
            where: { key: update.key },
            update: { value: update.value ?? '' },
            create: {
              key: update.key,
              value: update.value ?? '',
              group: update.key.includes('.')
                ? update.key.split('.')[0]
                : 'general',
            },
          }),
        ),
      );

      successResponse(res, results, 'Settings updated successfully');
    } catch (err) {
      next(err);
    }
  },
);

router.put(
  '/:key',
  authenticate,
  authorize('settings.edit'),
  validate(updateSettingSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { key } = req.params;
      const { value } = req.body;

      const setting = await prisma.setting.upsert({
        where: { key },
        update: { value: value ?? '' },
        create: {
          key,
          value: value ?? '',
          group: key.includes('.') ? key.split('.')[0] : 'general',
        },
      });

      successResponse(res, setting, 'Setting updated successfully');
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/public/:group',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { group } = req.params;

      const settings = await prisma.setting.findMany({
        where: {
          group,
          isPublic: true,
        },
        orderBy: { key: 'asc' },
      });

      const result = settings.reduce(
        (acc, setting) => {
          acc[setting.key] = setting.value;
          return acc;
        },
        {} as Record<string, string | null>,
      );

      successResponse(res, result);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
