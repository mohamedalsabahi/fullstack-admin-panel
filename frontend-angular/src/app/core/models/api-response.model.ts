export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface User {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  isAdmin: boolean;
  roles?: { role: { id: string; name: string } }[];
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  permissions?: { permission: Permission }[];
  users?: { user: { id: string; email: string; username: string } }[];
  _count?: { users: number };
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  name: string;
  slug: string;
  description?: string;
  group: string;
  createdAt: string;
}

export interface Setting {
  id: string;
  key: string;
  value?: string;
  type: string;
  group: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: unknown;
  ipAddress?: string;
  createdAt: string;
  user?: { id: string; email: string; username: string };
}

export interface LoginResponse {
  user: User & { roles: string[]; permissions: string[] };
  token: string;
}
