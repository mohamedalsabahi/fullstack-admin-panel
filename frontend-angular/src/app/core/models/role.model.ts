import { Permission } from './permission.model';

export interface Role {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  permissions?: { permission: Permission }[];
  _count?: { users: number };
  createdAt: string;
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissions?: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissions?: string[];
}
