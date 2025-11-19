import { auth } from "./auth";
import { db, schema } from "@/db";
import { eq, and } from "drizzle-orm";

// Role hierarchy for permission inheritance
const ROLE_HIERARCHY = {
  ADMIN: 100,
  PROJECT_MANAGER: 80,
  ACCOUNTANT: 60,
  SITE_ENGINEER: 40,
  CONTRACTOR: 20,
  VIEWER: 10,
} as const;

// Resource permissions mapping
const RESOURCE_PERMISSIONS = {
  // Project Management
  projects: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['create', 'read', 'update'],
    ACCOUNTANT: ['read'],
    SITE_ENGINEER: ['read', 'update'],
    CONTRACTOR: ['read'],
    VIEWER: ['read'],
  },
  tasks: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['create', 'read', 'update', 'delete'],
    ACCOUNTANT: ['read'],
    SITE_ENGINEER: ['create', 'read', 'update'],
    CONTRACTOR: ['read', 'update'],
    VIEWER: ['read'],
  },
  // Finance & Accounting
  finance: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    ACCOUNTANT: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['read'],
    SITE_ENGINEER: ['read'],
    CONTRACTOR: ['read'],
    VIEWER: ['read'],
  },
  accounts: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    ACCOUNTANT: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['read'],
    VIEWER: ['read'],
  },
  // Logistics & Materials
  vendors: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['create', 'read', 'update'],
    ACCOUNTANT: ['read'],
    SITE_ENGINEER: ['read'],
    CONTRACTOR: ['read'],
    VIEWER: ['read'],
  },
  materials: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['create', 'read', 'update'],
    ACCOUNTANT: ['read'],
    SITE_ENGINEER: ['create', 'read', 'update'],
    CONTRACTOR: ['read'],
    VIEWER: ['read'],
  },
  // Document Management
  documents: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['create', 'read', 'update', 'delete'],
    ACCOUNTANT: ['create', 'read', 'update'],
    SITE_ENGINEER: ['create', 'read', 'update'],
    CONTRACTOR: ['read', 'update'],
    VIEWER: ['read'],
  },
  // User Management
  users: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['read'],
    ACCOUNTANT: ['read'],
    SITE_ENGINEER: ['read'],
    CONTRACTOR: [],
    VIEWER: [],
  },
  roles: {
    ADMIN: ['create', 'read', 'update', 'delete'],
    PROJECT_MANAGER: ['read'],
    ACCOUNTANT: ['read'],
    SITE_ENGINEER: ['read'],
    CONTRACTOR: [],
    VIEWER: [],
  },
} as const;

// Get user roles from database
export async function getUserRoles(userId: string) {
  try {
    const userRoles = await db
      .select({
        role: schema.userRoles.roleId,
        roleName: schema.roles.name,
        permissions: schema.roles.permissions,
      })
      .from(schema.userRoles)
      .leftJoin(schema.roles, eq(schema.userRoles.roleId, schema.roles.id))
      .where(eq(schema.userRoles.userId, userId));

    return userRoles.map(ur => ({
      roleId: ur.role,
      name: ur.roleName as keyof typeof ROLE_HIERARCHY,
      permissions: ur.permissions || {},
    }));
  } catch (error) {
    console.error('Error fetching user roles:', error);
    return [];
  }
}

// Check if user has specific role
export async function hasRole(userId: string, roleName: string): Promise<boolean> {
  try {
    const userRoles = await getUserRoles(userId);
    return userRoles.some(role => role.name === roleName);
  } catch (error) {
    console.error('Error checking user role:', error);
    return false;
  }
}

// Check if user has any of the specified roles
export async function hasAnyRole(userId: string, roleNames: string[]): Promise<boolean> {
  try {
    const userRoles = await getUserRoles(userId);
    return userRoles.some(role => roleNames.includes(role.name));
  } catch (error) {
    console.error('Error checking user roles:', error);
    return false;
  }
}

// Check if user has sufficient role level based on hierarchy
export async function hasMinimumRole(userId: string, minimumRole: keyof typeof ROLE_HIERARCHY): Promise<boolean> {
  try {
    const userRoles = await getUserRoles(userId);
    const minimumLevel = ROLE_HIERARCHY[minimumRole];

    return userRoles.some(role => {
      const userRoleLevel = ROLE_HIERARCHY[role.name];
      return userRoleLevel >= minimumLevel;
    });
  } catch (error) {
    console.error('Error checking minimum role:', error);
    return false;
  }
}

// Check if user has specific permission for a resource
export async function hasPermission(
  userId: string,
  resource: keyof typeof RESOURCE_PERMISSIONS,
  action: string
): Promise<boolean> {
  try {
    const userRoles = await getUserRoles(userId);

    for (const role of userRoles) {
      const rolePermissions = RESOURCE_PERMISSIONS[resource]?.[role.name];
      if (rolePermissions?.includes(action as any)) {
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('Error checking user permission:', error);
    return false;
  }
}

// Check if user can access a resource with specific action
export async function canAccess(
  userId: string,
  resource: keyof typeof RESOURCE_PERMISSIONS,
  action: string
): Promise<boolean> {
  return hasPermission(userId, resource, action);
}

// Get all permissions for a user
export async function getUserPermissions(userId: string) {
  try {
    const userRoles = await getUserRoles(userId);
    const allPermissions: Record<string, string[]> = {};

    for (const resource of Object.keys(RESOURCE_PERMISSIONS)) {
      const resourceKey = resource as keyof typeof RESOURCE_PERMISSIONS;
      allPermissions[resourceKey] = [];

      for (const role of userRoles) {
        const rolePermissions = RESOURCE_PERMISSIONS[resourceKey]?.[role.name] || [];
        allPermissions[resourceKey] = [
          ...new Set([...allPermissions[resourceKey], ...rolePermissions])
        ];
      }
    }

    return allPermissions;
  } catch (error) {
    console.error('Error fetching user permissions:', error);
    return {};
  }
}

// Role-based middleware functions for server-side
export function requireRole(roleName: string) {
  return async (userId: string): Promise<boolean> => {
    return hasRole(userId, roleName);
  };
}

export function requireAnyRole(roleNames: string[]) {
  return async (userId: string): Promise<boolean> => {
    return hasAnyRole(userId, roleNames);
  };
}

export function requireMinimumRole(minimumRole: keyof typeof ROLE_HIERARCHY) {
  return async (userId: string): Promise<boolean> => {
    return hasMinimumRole(userId, minimumRole);
  };
}

export function requirePermission(resource: keyof typeof RESOURCE_PERMISSIONS, action: string) {
  return async (userId: string): Promise<boolean> => {
    return hasPermission(userId, resource, action);
  };
}

// Client-side utility functions (assuming we have session data)
export function hasRoleClient(userRoles: string[], roleName: string): boolean {
  return userRoles.includes(roleName);
}

export function hasAnyRoleClient(userRoles: string[], roleNames: string[]): boolean {
  return roleNames.some(role => userRoles.includes(role));
}

export function canAccessClient(
  userRoles: string[],
  resource: keyof typeof RESOURCE_PERMISSIONS,
  action: string
): boolean {
  for (const roleName of userRoles) {
    const rolePermissions = RESOURCE_PERMISSIONS[resource]?.[roleName as keyof typeof ROLE_HIERARCHY];
    if (rolePermissions?.includes(action as any)) {
      return true;
    }
  }
  return false;
}

// Export types for use throughout the application
export type UserRole = keyof typeof ROLE_HIERARCHY;
export type Resource = keyof typeof RESOURCE_PERMISSIONS;
export type PermissionAction = 'create' | 'read' | 'update' | 'delete';

export interface UserPermission {
  resource: Resource;
  actions: PermissionAction[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  permissions: UserPermission[];
}