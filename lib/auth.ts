import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db"; // your drizzle instance
import { account, session, user, verification } from "@/db/schema/auth";
import { getUserRoles, UserProfile } from "./rbac";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg", // or "mysql", "sqlite"
        schema: {
            user: user,
            account: account,
            session: session,
            verification: verification,
        }
    }),
    emailAndPassword: {
        enabled: true,
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 minutes
        }
    },
    // Custom session data to include user roles
    sessionExpiresIn: 60 * 60 * 24 * 7,
    // Add custom user data to session
    advanced: {
        generateId: false,
        // Add custom session data
        session: {
            // Add roles to session
            user: {
                additionalFields: {
                    roles: {
                        type: "string[]",
                        required: false,
                    }
                }
            }
        }
    },
    // Custom hooks to add role data
    hooks: {
        after: [
            {
                matcher(context) {
                    return context.path === "/sign-in" || context.path === "/sign-up";
                },
                handler: async (ctx) => {
                    // After successful authentication, we can update the session with roles
                    // This will be handled by the session middleware
                    return ctx;
                }
            }
        ]
    }
});

// Helper function to get user profile with roles
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
        // Get user basic info
        const userRecord = await db.query.user.findFirst({
            where: (user, { eq }) => eq(user.id, userId),
        });

        if (!userRecord) {
            return null;
        }

        // Get user roles
        const userRoles = await getUserRoles(userId);
        const roleNames = userRoles.map(role => role.name);

        // Get user permissions
        const permissions: any[] = [];

        // This would be populated by a more complex permission system
        // For now, we'll create a basic structure
        for (const resource of Object.keys({
            projects: ['create', 'read', 'update', 'delete'],
            tasks: ['create', 'read', 'update', 'delete'],
            finance: ['create', 'read', 'update', 'delete'],
            documents: ['create', 'read', 'update', 'delete'],
        } as const)) {
            permissions.push({
                resource,
                actions: ['read'], // Default basic permissions
            });
        }

        return {
            id: userRecord.id,
            name: userRecord.name,
            email: userRecord.email,
            roles: roleNames,
            permissions,
        };
    } catch (error) {
        console.error('Error fetching user profile:', error);
        return null;
    }
}