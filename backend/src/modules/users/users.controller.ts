import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { config } from '../../config';
import { authenticate, authorize } from '../../middleware/auth';
import { validate, paginationSchema, idSchema } from '../../middleware/validate';
import { successResponse, paginatedResponse } from '../../shared/utils/logger';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

const createUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    username: z.string().min(3).max(50),
    password: z.string().min(8),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    avatar: z.string().optional(),
    isActive: z.boolean().optional().default(true),
    roleIds: z.array(z.string().uuid()).optional().default([]),
  }),
});

const updateUserSchema = z.object({
  body: z.object({
    email: z.string().email().optional(),
    username: z.string().min(3).max(50).optional(),
    password: z.string().min(8).optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    avatar: z.string().optional(),
    isActive: z.boolean().optional(),
    roleIds: z.array(z.string().uuid()).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

router.get(
  '/',
  authenticate,
  authorize('users.view'),
  validate(paginationSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || config.pagination.defaultPage;
      const limit = parseInt(req.query.limit as string) || config.pagination.defaultLimit;
      const search = (req.query.search as string) || '';

      const where = search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' as const } },
              { username: { contains: search, mode: 'insensitive' as const } },
              { firstName: { contains: search, mode: 'insensitive' as const } },
              { lastName: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {};

      const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            phone: true,
            isActive: true,
            isAdmin: true,
            createdAt: true,
            updatedAt: true,
            lastLogin: true,
            roles: {
              include: {
                role: {
                  select: { id: true, name: true },
                },
              },
            },
          },
        }),
        prisma.user.count({ where }),
      ]);

      paginatedResponse(res, users, total, page, limit);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  authenticate,
  authorize('users.view'),
  validate(idSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.id },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true,
          phone: true,
          isActive: true,
          isAdmin: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true,
          roles: {
            include: {
              role: {
                select: { id: true, name: true },
              },
            },
          },
        },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      successResponse(res, user);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  authenticate,
  authorize('users.create'),
  validate(createUserSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        email,
        username,
        password,
        firstName,
        lastName,
        phone,
        avatar,
        isActive,
        roleIds,
      } = req.body;

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email,
            username,
            password: hashedPassword,
            firstName,
            lastName,
            phone,
            avatar,
            isActive,
            roles:
              roleIds.length > 0
                ? {
                    create: roleIds.map((roleId: string) => ({
                      roleId,
                    })),
                  }
                : undefined,
          },
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            phone: true,
            isActive: true,
            isAdmin: true,
            createdAt: true,
            updatedAt: true,
            roles: {
              include: {
                role: { select: { id: true, name: true } },
              },
            },
          },
        });

        return newUser;
      });

      successResponse(res, user, 'User created successfully', 201);
    } catch (err) {
      next(err);
    }
  },
);

router.put(
  '/:id',
  authenticate,
  authorize('users.edit'),
  validate(updateUserSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const {
        email,
        username,
        password,
        firstName,
        lastName,
        phone,
        avatar,
        isActive,
        roleIds,
      } = req.body;

      if (id === req.user!.id && isActive === false) {
        throw new AppError('You cannot deactivate your own account', 400);
      }

      const existingUser = await prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        throw new AppError('User not found', 404);
      }

      const user = await prisma.$transaction(async (tx) => {
        const updateData: Record<string, unknown> = {};
        if (email !== undefined) updateData.email = email;
        if (username !== undefined) updateData.username = username;
        if (password !== undefined) {
          updateData.password = await bcrypt.hash(password, 12);
        }
        if (firstName !== undefined) updateData.firstName = firstName;
        if (lastName !== undefined) updateData.lastName = lastName;
        if (phone !== undefined) updateData.phone = phone;
        if (avatar !== undefined) updateData.avatar = avatar;
        if (isActive !== undefined) updateData.isActive = isActive;

        const updatedUser = await tx.user.update({
          where: { id },
          data: updateData,
        });

        if (roleIds !== undefined) {
          await tx.userRole.deleteMany({ where: { userId: id } });

          if (roleIds.length > 0) {
            await tx.userRole.createMany({
              data: roleIds.map((roleId: string) => ({
                userId: id,
                roleId,
              })),
            });
          }
        }

        return tx.user.findUnique({
          where: { id },
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            phone: true,
            isActive: true,
            isAdmin: true,
            createdAt: true,
            updatedAt: true,
            roles: {
              include: {
                role: { select: { id: true, name: true } },
              },
            },
          },
        });
      });

      successResponse(res, user, 'User updated successfully');
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:id',
  authenticate,
  authorize('users.delete'),
  validate(idSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      if (id === req.user!.id) {
        throw new AppError('You cannot delete your own account', 400);
      }

      const existingUser = await prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        throw new AppError('User not found', 404);
      }

      await prisma.user.delete({ where: { id } });

      successResponse(res, null, 'User deleted successfully');
    } catch (err) {
      next(err);
    }
  },
);

export default router;
