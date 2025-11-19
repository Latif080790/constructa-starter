import { db } from "@/db";
import { schema } from "@/db";

export async function seedInitialData() {
  try {
    console.log("Seeding initial data...");

    // Insert default roles
    const roles = [
      { name: "ADMIN", description: "Full system access with all permissions" },
      { name: "PROJECT_MANAGER", description: "Can manage projects, tasks, and teams" },
      { name: "ACCOUNTANT", description: "Can manage financial data and accounting" },
      { name: "SITE_ENGINEER", description: "Can manage site operations and materials" },
      { name: "CONTRACTOR", description: "Can view assigned projects and update tasks" },
      { name: "VIEWER", description: "Read-only access to assigned resources" },
    ];

    for (const role of roles) {
      await db.insert(schema.roles).values({
        ...role,
        permissions: getDefaultPermissions(role.name as any),
      }).onConflictDoNothing();
    }

    console.log("✅ Initial roles seeded successfully");

    // Create default admin user if no users exist
    const existingUsers = await db.select().from(schema.user).limit(1);
    if (existingUsers.length === 0) {
      // This would typically be handled by your auth system
      console.log("ℹ️ No users found - admin user should be created through the registration process");
    }

    console.log("✅ Initial data seeding completed");
  } catch (error) {
    console.error("❌ Error seeding initial data:", error);
    throw error;
  }
}

function getDefaultPermissions(role: string) {
  switch (role) {
    case "ADMIN":
      return {
        projects: ["create", "read", "update", "delete"],
        tasks: ["create", "read", "update", "delete"],
        finance: ["create", "read", "update", "delete"],
        accounts: ["create", "read", "update", "delete"],
        vendors: ["create", "read", "update", "delete"],
        materials: ["create", "read", "update", "delete"],
        documents: ["create", "read", "update", "delete"],
        users: ["create", "read", "update", "delete"],
        roles: ["create", "read", "update", "delete"],
      };
    case "PROJECT_MANAGER":
      return {
        projects: ["create", "read", "update"],
        tasks: ["create", "read", "update", "delete"],
        finance: ["read"],
        accounts: ["read"],
        vendors: ["create", "read", "update"],
        materials: ["create", "read", "update"],
        documents: ["create", "read", "update", "delete"],
        users: ["read"],
      };
    case "ACCOUNTANT":
      return {
        projects: ["read"],
        tasks: ["read"],
        finance: ["create", "read", "update", "delete"],
        accounts: ["create", "read", "update", "delete"],
        vendors: ["read", "update"],
        materials: ["read"],
        documents: ["create", "read", "update"],
      };
    case "SITE_ENGINEER":
      return {
        projects: ["read", "update"],
        tasks: ["create", "read", "update"],
        finance: ["read"],
        vendors: ["read"],
        materials: ["create", "read", "update"],
        documents: ["create", "read", "update"],
      };
    case "CONTRACTOR":
      return {
        projects: ["read"],
        tasks: ["read", "update"],
        finance: ["read"],
        materials: ["read"],
        documents: ["read"],
      };
    case "VIEWER":
      return {
        projects: ["read"],
        tasks: ["read"],
        finance: ["read"],
        vendors: ["read"],
        materials: ["read"],
        documents: ["read"],
      };
    default:
      return {};
  }
}