"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "better-auth/react";
import { UserRole, Resource, PermissionAction, UserProfile } from "@/lib/rbac";
import { hasPermission, hasAnyRole, canAccessClient } from "@/lib/rbac";

interface RBACContextType {
  user: UserProfile | null;
  isLoading: boolean;
  hasRole: (role: UserRole) => boolean;
  hasAnyRole: (roles: UserRole[]) => boolean;
  hasPermission: (resource: Resource, action: PermissionAction) => boolean;
  canAccess: (resource: Resource, action: PermissionAction) => boolean;
  isAdmin: boolean;
  isProjectManager: boolean;
  isAccountant: boolean;
  isSiteEngineer: boolean;
  isContractor: boolean;
  isViewer: boolean;
}

const RBACContext = createContext<RBACContextType | undefined>(undefined);

export function RBACProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      // For now, we'll create a basic user profile
      // In a real implementation, you'd fetch this from an API endpoint
      const profile: UserProfile = {
        id: session.user.id!,
        name: session.user.name || "",
        email: session.user.email || "",
        roles: [], // This would be populated from the session or API
        permissions: [], // This would be populated from the session or API
      };

      setUserProfile(profile);
    } else if (status === "unauthenticated") {
      setUserProfile(null);
    }

    setIsLoading(false);
  }, [session, status]);

  // Client-side role checking functions
  const hasRoleCheck = (role: UserRole): boolean => {
    if (!userProfile) return false;
    return userProfile.roles.includes(role);
  };

  const hasAnyRoleCheck = (roles: UserRole[]): boolean => {
    if (!userProfile) return false;
    return roles.some(role => userProfile.roles.includes(role));
  };

  const hasPermissionCheck = (resource: Resource, action: PermissionAction): boolean => {
    if (!userProfile) return false;
    return canAccessClient(userProfile.roles, resource, action);
  };

  // Convenience properties
  const isAdmin = hasRoleCheck("ADMIN");
  const isProjectManager = hasRoleCheck("PROJECT_MANAGER") || isAdmin;
  const isAccountant = hasRoleCheck("ACCOUNTANT") || isAdmin;
  const isSiteEngineer = hasRoleCheck("SITE_ENGINEER") || isProjectManager || isAdmin;
  const isContractor = hasRoleCheck("CONTRACTOR") || isSiteEngineer || isAdmin;
  const isViewer = hasRoleCheck("VIEWER") || isContractor || isAdmin;

  const value: RBACContextType = {
    user: userProfile,
    isLoading,
    hasRole: hasRoleCheck,
    hasAnyRole: hasAnyRoleCheck,
    hasPermission: hasPermissionCheck,
    canAccess: hasPermissionCheck,
    isAdmin,
    isProjectManager,
    isAccountant,
    isSiteEngineer,
    isContractor,
    isViewer,
  };

  return (
    <RBACContext.Provider value={value}>
      {children}
    </RBACContext.Provider>
  );
}

export function useRBAC() {
  const context = useContext(RBACContext);
  if (context === undefined) {
    throw new Error("useRBAC must be used within a RBACProvider");
  }
  return context;
}

// Higher-order component for role-based component protection
export function withRole<T extends object>(
  Component: React.ComponentType<T>,
  requiredRoles: UserRole[]
) {
  return function RoleProtectedComponent(props: T) {
    const { hasAnyRole, isLoading } = useRBAC();

    if (isLoading) {
      return <div>Loading...</div>;
    }

    if (!hasAnyRole(requiredRoles)) {
      return (
        <div className="text-center p-4">
          <p className="text-gray-500">You don't have permission to view this component.</p>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

// Component for conditional rendering based on permissions
export function PermissionGate({
  resource,
  action,
  children,
  fallback = null,
}: {
  resource: Resource;
  action: PermissionAction;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { hasPermission, isLoading } = useRBAC();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!hasPermission(resource, action)) {
    return fallback;
  }

  return <>{children}</>;
}

// Component for role-based rendering
export function RoleGate({
  roles,
  children,
  fallback = null,
}: {
  roles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { hasAnyRole, isLoading } = useRBAC();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!hasAnyRole(roles)) {
    return fallback;
  }

  return <>{children}</>;
}