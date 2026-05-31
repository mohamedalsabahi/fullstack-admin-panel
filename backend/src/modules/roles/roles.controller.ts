import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { config } from '../../config';
import { authenticate, authorize } from '../../middleware/auth';
import { validate, paginationSchema, idSchema } from '../../middleware/validate';
import { successResponse, paginatedResponse } from '../../shared/utils/logger';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50),
    description: z.string().optional(),
    isDefault: z.boolean().optional().default(false),
    permissionIds: z.array(z.string().uuid()).optional().default([]),
  }),
});

const updateRoleSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50).optional(),
    description: z.string().optional(),
    isDefault: z.boolean().optional(),
    permissionIds: z.array(z.string().uuid()).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

router.get(
  '/',
  authenticate,
  authorize('roles.view'),
  validate(paginationSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || config.pagination.defaultPage;
      const limit =
        parseInt(req.query.limit as string) || config.pagination.defaultLimit;

      const [roles, total] = await prisma.$transaction([
        prisma.role.findMany({
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            permissions: {
              include: {
                permission: {
                  select: { id: true, name: true, slug: true, group: true },
                },
              },
            },
            _count: {
              select: { users: true },
            },
          },
        }),
        prisma.role.count(),
      ]);

      paginatedResponse(res, roles, total, page, limit);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  authenticate,
  authorize('roles.view'),
  validate(idSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const role = await prisma.role.findUnique({
        where: { id: req.params.id },
        include: {
          permissions: {
            include: {
              permission: {
                select: { id: true, name: true, slug: true, group: true },
              },
            },
          },
          _count: {
            select: { users: true },
          },
        },
      });

      if (!role) {
        throw new AppError('Role not found', 404);
      }

      successResponse(res, role);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  authenticate,
  authorize('roles.create'),
  validate(createRoleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, description, isDefault, permissionIds } = req.body;

      const role = await prisma.$transaction(async (tx) => {
        const newRole = await tx.role.create({
          data: {
            name,
            description,
            isDefault,
            permissions:
              permissionIds.length > 0
                ? {
                    create: permissionIds.map((permissionId: string) => ({
                      permissionId,
                    })),
                  }
                : undefined,
          },
          include: {
            permissions: {
              include: {
                permission: {
                  select: { id: true, name: true, slug: true, group: true },
                },
              },
            },
            _count: {
              select: { users: true },
            },
          },
        });

        return newRole;
      });

      successResponse(res, role, 'Role created successfully', 201);
    } catch (err) {
      next(err);
    }
  },
);

router.put(
  '/:id',
  authenticate,
  authorize('roles.edit'),
  validate(updateRoleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { name, description, isDefault, permissionIds } = req.body;

      const existingRole = await prisma.role.findUnique({
        where: { id },
      });

      if (!existingRole) {
        throw new AppError('Role not found', 404);
      }

      const role = await prisma.$transaction(async (tx) => {
        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (isDefault !== undefined) updateData.isDefault = isDefault;

        await tx.role.update({
          where: { id },
          data: updateData,
        });

        if (permissionIds !== undefined) {
          await tx.rolePermission.deleteMany({ where: { roleId: id } });

          if (permissionIds.length > 0) {
            await tx.rolePermission.createMany({
              data: permissionIds.map((permissionId: string) => ({
                roleId: id,
                permissionId,
              })),
            });
          }
        }

        return tx.role.findUnique({
          where: { id },
          include: {
            permissions: {
              include: {
                permission: {
                  select: { id: true, name: true, slug: true, group: true },
                },
              },
            },
            _count: {
              select: { users: true },
            },
          },
        });
      });

      successResponse(res, role, 'Role updated successfully');
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:id',
  authenticate,
  authorize('roles.delete'),
  validate(idSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const existingRole = await prisma.role.findUnique({
        where: { id },
        include: { _count: { select: { users: true } } },
      });

      if (!existingRole) {
        throw new AppError('Role not found', 404);
      }

      if (existingRole._count.users > 0) {
        throw new AppError(
          'Cannot delete role with assigned users. Remove users first.',
          400,
        );
      }

      await prisma.role.delete({ where: { id } });

      successResponse(res, null, 'Role deleted successfully');
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/permissions/list',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const permissions = await prisma.permission.findMany({
        orderBy: [{ group: 'asc' }, { name: 'asc' }],
      });

      const grouped = permissions.reduce(
        (acc, perm) => {
          if (!acc[perm.group]) {
            acc[perm.group] = [];
          }
          acc[perm.group].push(perm);
          return acc;
        },
        {} as Record<string, typeof permissions>,
      );

      successResponse(res, { permissions, grouped });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
