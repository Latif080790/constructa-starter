import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { hasRole, hasMinimumRole, hasPermission } from "@/lib/rbac";

// Define route permissions
const ROUTE_PERMISSIONS = {
  // Dashboard routes
  "/dashboard": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
  },
  // Project management routes
  "/dashboard/projects": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    resource: "projects",
    action: "read",
  },
  "/dashboard/projects/create": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER"],
    resource: "projects",
    action: "create",
  },
  "/dashboard/projects/[id]": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    resource: "projects",
    action: "read",
  },
  "/dashboard/projects/[id]/edit": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER"],
    resource: "projects",
    action: "update",
  },
  "/dashboard/tasks": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "SITE_ENGINEER", "CONTRACTOR"],
    resource: "tasks",
    action: "read",
  },
  // Finance routes
  "/dashboard/finance": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "ACCOUNTANT", "PROJECT_MANAGER"],
    resource: "finance",
    action: "read",
  },
  "/dashboard/finance/accounts": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "ACCOUNTANT"],
    resource: "accounts",
    action: "read",
  },
  // Logistics routes
  "/dashboard/logistics": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    resource: "materials",
    action: "read",
  },
  "/dashboard/vendors": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT"],
    resource: "vendors",
    action: "read",
  },
  // Document routes
  "/dashboard/documents": {
    requiresAuth: true,
    allowedRoles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    resource: "documents",
    action: "read",
  },
  // Admin routes
  "/dashboard/admin": {
    requiresAuth: true,
    allowedRoles: ["ADMIN"],
  },
  "/dashboard/admin/users": {
    requiresAuth: true,
    allowedRoles: ["ADMIN"],
    resource: "users",
    action: "read",
  },
  "/dashboard/admin/roles": {
    requiresAuth: true,
    allowedRoles: ["ADMIN"],
    resource: "roles",
    action: "read",
  },
} as const;

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/sign-in",
  "/sign-up",
  "/about",
  "/pricing",
  "/contact",
  "/blog",
  "/docs",
  "/api",
];

// Helper function to normalize path for matching
function normalizePath(path: string): string {
  // Remove query parameters
  path = path.split("?")[0];
  // Remove trailing slashes
  path = path.replace(/\/$/, "");
  // Convert dynamic routes to pattern
  return path;
}

// Helper function to match route pattern
function matchRoute(path: string): string {
  const normalizedPath = normalizePath(path);

  // Check for dynamic routes
  for (const route of Object.keys(ROUTE_PERMISSIONS)) {
    if (route.includes("[") && route.includes("]")) {
      // Convert [id] to actual pattern matching
      const regexPattern = route.replace(/\[([^\]]+)\]/g, "[^/]+");
      const regex = new RegExp(`^${regexPattern}$`);
      if (regex.test(normalizedPath)) {
        return route;
      }
    }
  }

  return normalizedPath;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files, API routes, and auth routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/api/auth") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".jpeg") ||
    pathname.endsWith(".gif") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".css") ||
    pathname.endsWith(".js") ||
    pathname.endsWith(".json")
  ) {
    return NextResponse.next();
  }

  // Allow public routes
  if (PUBLIC_ROUTES.some(route => pathname.startsWith(route) || pathname === route)) {
    return NextResponse.next();
  }

  // Check if user is authenticated
  const session = await auth();

  if (!session) {
    // Redirect to sign-in if not authenticated and trying to access protected route
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(signInUrl);
  }

  const userId = session.user?.id;
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Find the matching route configuration
  const matchedRoute = matchRoute(pathname);
  const routeConfig = ROUTE_PERMISSIONS[matchedRoute as keyof typeof ROUTE_PERMISSIONS];

  if (routeConfig) {
    // Check if user has required role
    if (routeConfig.allowedRoles && routeConfig.allowedRoles.length > 0) {
      const hasRequiredRole = await hasAnyRole(userId, routeConfig.allowedRoles);
      if (!hasRequiredRole) {
        // User doesn't have required role
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    // Check if user has required permission for specific resources
    if (routeConfig.resource && routeConfig.action) {
      const hasRequiredPermission = await hasPermission(userId, routeConfig.resource, routeConfig.action);
      if (!hasRequiredPermission) {
        // User doesn't have required permission
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }
  }

  // Check for project-specific access if projectId is in the path
  const pathMatch = pathname.match(/\/dashboard\/projects\/([^\/]+)/);
  if (pathMatch) {
    const projectId = pathMatch[1];
    // Here you could add project-specific access control
    // For example, check if user is assigned to this project
  }

  return NextResponse.next();
}

// Helper function to check if user has any of the specified roles
async function hasAnyRole(userId: string, roles: string[]): Promise<boolean> {
  for (const role of roles) {
    if (await hasRole(userId, role)) {
      return true;
    }
  }
  return false;
}

// Configure middleware to run on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};