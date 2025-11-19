import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as mainSchema from './schema/index';

export const db = drizzle(process.env.DATABASE_URL!, {
  schema: { ...authSchema, ...mainSchema },
});

// Export all schema tables for easy access
export const schema = { ...authSchema, ...mainSchema };

// Export commonly used tables directly
export const {
  // Auth tables
  user,
  session,
  account,
  verification,
  // Role and permission tables
  roles,
  userRoles,
  permissions,
  rolePermissions,
  // Project management tables
  projects,
  tasks,
  wbsItems,
  projectAssignments,
  // Finance tables
  chartOfAccounts,
  journalEntries,
  transactions,
  accountsPayable,
  accountsReceivable,
  // Logistics tables
  vendors,
  materials,
  materialRequests,
  materialRequestItems,
  purchaseOrders,
  purchaseOrderItems,
  goodsReceipts,
  goodsReceiptItems,
  inventory,
  // Document management tables
  documents,
  documentVersions,
  documentSignatures,
  documentTemplates,
  // Audit and monitoring tables
  auditLogs,
  systemMetrics,
  // AI features tables
  aiConversations,
  aiMessages,
  aiPredictions,
} = schema;