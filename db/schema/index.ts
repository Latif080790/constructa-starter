import {
    pgTable,
    text,
    timestamp,
    boolean,
    integer,
    decimal,
    serial,
    pgEnum,
    varchar,
    jsonb,
    primaryKey,
    index
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// Enums for various status fields
export const userRoleEnum = pgEnum("user_role", ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"]);
export const projectStatusEnum = pgEnum("project_status", ["PLANNING", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]);
export const taskStatusEnum = pgEnum("task_status", ["TODO", "IN_PROGRESS", "REVIEW", "COMPLETED", "CANCELLED"]);
export const taskPriorityEnum = pgEnum("task_priority", ["LOW", "MEDIUM", "HIGH", "URGENT"]);
export const transactionTypeEnum = pgEnum("transaction_type", ["INCOME", "EXPENSE", "TRANSFER"]);
export const accountTypeEnum = pgEnum("account_type", ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"]);
export const materialStatusEnum = pgEnum("material_status", ["ACTIVE", "INACTIVE", "DISCONTINUED"]);
export const requestStatusEnum = pgEnum("request_status", ["DRAFT", "PENDING", "APPROVED", "REJECTED", "COMPLETED"]);
export const orderStatusEnum = pgEnum("order_status", ["DRAFT", "SENT", "APPROVED", "RECEIVED", "CANCELLED"]);
export const documentStatusEnum = pgEnum("document_status", ["DRAFT", "PENDING_REVIEW", "APPROVED", "REJECTED", "ARCHIVED"]);
export const auditActionEnum = pgEnum("audit_action", ["CREATE", "READ", "UPDATE", "DELETE", "LOGIN", "LOGOUT"]);

// ==============================
// USER ROLES AND PERMISSIONS
// ==============================

export const roles = pgTable("roles", {
    id: serial("id").primaryKey(),
    name: userRoleEnum("name").notNull().unique(),
    description: text("description"),
    permissions: jsonb("permissions").$defaultFn(() => ({})),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const userRoles = pgTable("user_roles", {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    roleId: integer("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
    assignedAt: timestamp("assigned_at").$defaultFn(() => new Date()).notNull(),
    assignedBy: text("assigned_by").references(() => user.id),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.roleId] }),
}));

export const permissions = pgTable("permissions", {
    id: serial("id").primaryKey(),
    name: text("name").notNull().unique(),
    resource: text("resource").notNull(),
    action: text("action").notNull(),
    description: text("description"),
});

export const rolePermissions = pgTable("role_permissions", {
    roleId: integer("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
    permissionId: integer("permission_id").notNull().references(() => permissions.id, { onDelete: "cascade" }),
}, (table) => ({
    pk: primaryKey({ columns: [table.roleId, table.permissionId] }),
}));

// ==============================
// PROJECT MANAGEMENT
// ==============================

export const projects = pgTable("projects", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    code: varchar("code", { length: 50 }).unique().notNull(),
    status: projectStatusEnum("status").default("PLANNING").notNull(),
    startDate: timestamp("start_date").notNull(),
    endDate: timestamp("end_date").notNull(),
    actualStartDate: timestamp("actual_start_date"),
    actualEndDate: timestamp("actual_end_date"),
    budget: decimal("budget", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    actualCost: decimal("actual_cost", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    progress: decimal("progress", { precision: 5, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    location: text("location"),
    clientName: varchar("client_name", { length: 255 }),
    clientContact: text("client_contact"),
    projectManagerId: text("project_manager_id").references(() => user.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
    metadata: jsonb("metadata").$defaultFn(() => ({})),
}, (table) => ({
    idxCode: index("idx_projects_code").on(table.code),
    idxStatus: index("idx_projects_status").on(table.status),
    idxProjectManager: index("idx_projects_project_manager").on(table.projectManagerId),
}));

export const tasks = pgTable("tasks", {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    status: taskStatusEnum("status").default("TODO").notNull(),
    priority: taskPriorityEnum("priority").default("MEDIUM").notNull(),
    assignedTo: text("assigned_to").references(() => user.id),
    parentId: integer("parent_id").references(() => tasks.id, { onDelete: "cascade" }),
    wbsCode: varchar("wbs_code", { length: 50 }),
    estimatedHours: decimal("estimated_hours", { precision: 8, scale: 2 }),
    actualHours: decimal("actual_hours", { precision: 8, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    startDate: timestamp("start_date"),
    endDate: timestamp("end_date"),
    actualStartDate: timestamp("actual_start_date"),
    actualEndDate: timestamp("actual_end_date"),
    progress: decimal("progress", { precision: 5, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    budget: decimal("budget", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    actualCost: decimal("actual_cost", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    createdBy: text("created_by").notNull().references(() => user.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
    dependencies: jsonb("dependencies").$defaultFn(() => []),
    tags: jsonb("tags").$defaultFn(() => []),
}, (table) => ({
    idxProject: index("idx_tasks_project").on(table.projectId),
    idxAssignedTo: index("idx_tasks_assigned_to").on(table.assignedTo),
    idxStatus: index("idx_tasks_status").on(table.status),
    idxWbsCode: index("idx_tasks_wbs_code").on(table.wbsCode),
}));

export const wbsItems = pgTable("wbs_items", {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 50 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    level: integer("level").notNull(),
    parentId: integer("parent_id").references(() => wbsItems.id, { onDelete: "cascade" }),
    budget: decimal("budget", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    actualCost: decimal("actual_cost", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.projectId, table.code] }),
    idxProject: index("idx_wbs_project").on(table.projectId),
    idxParent: index("idx_wbs_parent").on(table.parentId),
}));

export const projectAssignments = pgTable("project_assignments", {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 100 }).notNull(),
    assignedAt: timestamp("assigned_at").$defaultFn(() => new Date()).notNull(),
    assignedBy: text("assigned_by").references(() => user.id),
}, (table) => ({
    idxProject: index("idx_project_assignments_project").on(table.projectId),
    idxUser: index("idx_project_assignments_user").on(table.userId),
}));

// ==============================
// FINANCE & ACCOUNTING
// ==============================

export const chartOfAccounts = pgTable("chart_of_accounts", {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 20 }).unique().notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    type: accountTypeEnum("type").notNull(),
    parentId: integer("parent_id").references(() => chartOfAccounts.id, { onDelete: "cascade" }),
    level: integer("level").default(1).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxCode: index("idx_coa_code").on(table.code),
    idxType: index("idx_coa_type").on(table.type),
    idxParent: index("idx_coa_parent").on(table.parentId),
}));

export const journalEntries = pgTable("journal_entries", {
    id: serial("id").primaryKey(),
    entryNumber: varchar("entry_number", { length: 50 }).unique().notNull(),
    date: timestamp("date").notNull(),
    description: text("description").notNull(),
    reference: varchar("reference", { length: 100 }),
    projectId: integer("project_id").references(() => projects.id),
    totalDebit: decimal("total_debit", { precision: 15, scale: 2 }).notNull(),
    totalCredit: decimal("total_credit", { precision: 15, scale: 2 }).notNull(),
    status: varchar("status", { length: 20 }).default("POSTED").notNull(),
    createdBy: text("created_by").notNull().references(() => user.id),
    approvedBy: text("approved_by").references(() => user.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxEntryNumber: index("idx_je_entry_number").on(table.entryNumber),
    idxDate: index("idx_je_date").on(table.date),
    idxProject: index("idx_je_project").on(table.projectId),
}));

export const transactions = pgTable("transactions", {
    id: serial("id").primaryKey(),
    journalEntryId: integer("journal_entry_id").notNull().references(() => journalEntries.id, { onDelete: "cascade" }),
    accountId: integer("account_id").notNull().references(() => chartOfAccounts.id, { onDelete: "restrict" }),
    description: text("description"),
    debit: decimal("debit", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    credit: decimal("credit", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    projectId: integer("project_id").references(() => projects.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxJournalEntry: index("idx_transactions_je").on(table.journalEntryId),
    idxAccount: index("idx_transactions_account").on(table.accountId),
    idxProject: index("idx_transactions_project").on(table.projectId),
}));

export const accountsPayable = pgTable("accounts_payable", {
    id: serial("id").primaryKey(),
    vendorId: integer("vendor_id").notNull().references(() => vendors.id, { onDelete: "restrict" }),
    invoiceNumber: varchar("invoice_number", { length: 100 }).unique().notNull(),
    invoiceDate: timestamp("invoice_date").notNull(),
    dueDate: timestamp("due_date").notNull(),
    amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
    paidAmount: decimal("paid_amount", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    balance: decimal("balance", { precision: 15, scale: 2 }).notNull(),
    status: varchar("status", { length: 20 }).default("PENDING").notNull(),
    description: text("description"),
    projectId: integer("project_id").references(() => projects.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxVendor: index("idx_ap_vendor").on(table.vendorId),
    idxInvoiceNumber: index("idx_ap_invoice").on(table.invoiceNumber),
    idxDueDate: index("idx_ap_due_date").on(table.dueDate),
    idxStatus: index("idx_ap_status").on(table.status),
}));

export const accountsReceivable = pgTable("accounts_receivable", {
    id: serial("id").primaryKey(),
    clientId: varchar("client_id", { length: 255 }).notNull(),
    invoiceNumber: varchar("invoice_number", { length: 100 }).unique().notNull(),
    invoiceDate: timestamp("invoice_date").notNull(),
    dueDate: timestamp("due_date").notNull(),
    amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
    paidAmount: decimal("paid_amount", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    balance: decimal("balance", { precision: 15, scale: 2 }).notNull(),
    status: varchar("status", { length: 20 }).default("PENDING").notNull(),
    description: text("description"),
    projectId: integer("project_id").references(() => projects.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxClient: index("idx_ar_client").on(table.clientId),
    idxInvoiceNumber: index("idx_ar_invoice").on(table.invoiceNumber),
    idxDueDate: index("idx_ar_due_date").on(table.dueDate),
    idxStatus: index("idx_ar_status").on(table.status),
}));

// ==============================
// LOGISTICS & MATERIALS
// ==============================

export const vendors = pgTable("vendors", {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 50 }).unique().notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    contactPerson: varchar("contact_person", { length: 255 }),
    email: varchar("email", { length: 255 }),
    phone: varchar("phone", { length: 50 }),
    address: text("address"),
    city: varchar("city", { length: 100 }),
    country: varchar("country", { length: 100 }),
    taxId: varchar("tax_id", { length: 50 }),
    paymentTerms: varchar("payment_terms", { length: 100 }),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
    metadata: jsonb("metadata").$defaultFn(() => ({})),
}, (table) => ({
    idxCode: index("idx_vendors_code").on(table.code),
    idxName: index("idx_vendors_name").on(table.name),
    idxEmail: index("idx_vendors_email").on(table.email),
}));

export const materials = pgTable("materials", {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 50 }).unique().notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }),
    unit: varchar("unit", { length: 50 }).notNull(),
    unitPrice: decimal("unit_price", { precision: 15, scale: 2 }).notNull(),
    minStockLevel: integer("min_stock_level").default(0).notNull(),
    maxStockLevel: integer("max_stock_level").default(0).notNull(),
    currentStock: integer("current_stock").default(0).notNull(),
    status: materialStatusEnum("status").default("ACTIVE").notNull(),
    specifications: jsonb("specifications").$defaultFn(() => ({})),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxCode: index("idx_materials_code").on(table.code),
    idxName: index("idx_materials_name").on(table.name),
    idxCategory: index("idx_materials_category").on(table.category),
}));

export const materialRequests = pgTable("material_requests", {
    id: serial("id").primaryKey(),
    requestNumber: varchar("request_number", { length: 50 }).unique().notNull(),
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    requestedBy: text("requested_by").notNull().references(() => user.id),
    requestedAt: timestamp("requested_at").$defaultFn(() => new Date()).notNull(),
    requiredDate: timestamp("required_date").notNull(),
    status: requestStatusEnum("status").default("DRAFT").notNull(),
    priority: taskPriorityEnum("priority").default("MEDIUM").notNull(),
    notes: text("notes"),
    approvedBy: text("approved_by").references(() => user.id),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxRequestNumber: index("idx_mr_request_number").on(table.requestNumber),
    idxProject: index("idx_mr_project").on(table.projectId),
    idxRequestedBy: index("idx_mr_requested_by").on(table.requestedBy),
    idxStatus: index("idx_mr_status").on(table.status),
}));

export const materialRequestItems = pgTable("material_request_items", {
    id: serial("id").primaryKey(),
    requestId: integer("request_id").notNull().references(() => materialRequests.id, { onDelete: "cascade" }),
    materialId: integer("material_id").notNull().references(() => materials.id, { onDelete: "restrict" }),
    quantity: decimal("quantity", { precision: 15, scale: 2 }).notNull(),
    unitPrice: decimal("unit_price", { precision: 15, scale: 2 }).notNull(),
    totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxRequest: index("idx_mri_request").on(table.requestId),
    idxMaterial: index("idx_mri_material").on(table.materialId),
}));

export const purchaseOrders = pgTable("purchase_orders", {
    id: serial("id").primaryKey(),
    orderNumber: varchar("order_number", { length: 50 }).unique().notNull(),
    vendorId: integer("vendor_id").notNull().references(() => vendors.id, { onDelete: "restrict" }),
    projectId: integer("project_id").references(() => projects.id),
    materialRequestId: integer("material_request_id").references(() => materialRequests.id, { onDelete: "cascade" }),
    orderDate: timestamp("order_date").$defaultFn(() => new Date()).notNull(),
    expectedDate: timestamp("expected_date"),
    status: orderStatusEnum("status").default("DRAFT").notNull(),
    totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    taxAmount: decimal("tax_amount", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    discountAmount: decimal("discount_amount", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    netAmount: decimal("net_amount", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    terms: text("terms"),
    notes: text("notes"),
    createdBy: text("created_by").notNull().references(() => user.id),
    approvedBy: text("approved_by").references(() => user.id),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxOrderNumber: index("idx_po_order_number").on(table.orderNumber),
    idxVendor: index("idx_po_vendor").on(table.vendorId),
    idxProject: index("idx_po_project").on(table.projectId),
    idxStatus: index("idx_po_status").on(table.status),
    idxOrderDate: index("idx_po_order_date").on(table.orderDate),
}));

export const purchaseOrderItems = pgTable("purchase_order_items", {
    id: serial("id").primaryKey(),
    orderId: integer("order_id").notNull().references(() => purchaseOrders.id, { onDelete: "cascade" }),
    materialId: integer("material_id").notNull().references(() => materials.id, { onDelete: "restrict" }),
    quantity: decimal("quantity", { precision: 15, scale: 2 }).notNull(),
    unitPrice: decimal("unit_price", { precision: 15, scale: 2 }).notNull(),
    totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
    receivedQuantity: decimal("received_quantity", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxOrder: index("idx_poi_order").on(table.orderId),
    idxMaterial: index("idx_poi_material").on(table.materialId),
}));

export const goodsReceipts = pgTable("goods_receipts", {
    id: serial("id").primaryKey(),
    receiptNumber: varchar("receipt_number", { length: 50 }).unique().notNull(),
    purchaseOrderId: integer("purchase_order_id").notNull().references(() => purchaseOrders.id, { onDelete: "restrict" }),
    receiptDate: timestamp("receipt_date").$defaultFn(() => new Date()).notNull(),
    receivedBy: text("received_by").notNull().references(() => user.id),
    status: varchar("status", { length: 20 }).default("COMPLETED").notNull(),
    notes: text("notes"),
    qualityChecked: boolean("quality_checked").default(false).notNull(),
    qualityCheckedBy: text("quality_checked_by").references(() => user.id),
    qualityCheckedAt: timestamp("quality_checked_at"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxReceiptNumber: index("idx_gr_receipt_number").on(table.receiptNumber),
    idxPurchaseOrder: index("idx_gr_purchase_order").on(table.purchaseOrderId),
    idxReceiptDate: index("idx_gr_receipt_date").on(table.receiptDate),
}));

export const goodsReceiptItems = pgTable("goods_receipt_items", {
    id: serial("id").primaryKey(),
    receiptId: integer("receipt_id").notNull().references(() => goodsReceipts.id, { onDelete: "cascade" }),
    orderItemId: integer("order_item_id").notNull().references(() => purchaseOrderItems.id, { onDelete: "restrict" }),
    materialId: integer("material_id").notNull().references(() => materials.id, { onDelete: "restrict" }),
    orderedQuantity: decimal("ordered_quantity", { precision: 15, scale: 2 }).notNull(),
    receivedQuantity: decimal("received_quantity", { precision: 15, scale: 2 }).notNull(),
    acceptedQuantity: decimal("accepted_quantity", { precision: 15, scale: 2 }).notNull(),
    rejectedQuantity: decimal("rejected_quantity", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    unitPrice: decimal("unit_price", { precision: 15, scale: 2 }).notNull(),
    totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
    batchNumber: varchar("batch_number", { length: 100 }),
    expiryDate: timestamp("expiry_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxReceipt: index("idx_gri_receipt").on(table.receiptId),
    idxOrderItem: index("idx_gri_order_item").on(table.orderItemId),
    idxMaterial: index("idx_gri_material").on(table.materialId),
}));

export const inventory = pgTable("inventory", {
    id: serial("id").primaryKey(),
    materialId: integer("material_id").notNull().references(() => materials.id, { onDelete: "restrict" }),
    projectId: integer("project_id").references(() => projects.id, { onDelete: "cascade" }),
    location: varchar("location", { length: 255 }),
    batchNumber: varchar("batch_number", { length: 100 }),
    quantity: decimal("quantity", { precision: 15, scale: 2 }).notNull(),
    reservedQuantity: decimal("reserved_quantity", { precision: 15, scale: 2 }).$defaultFn(() => "0.00").notNull(),
    availableQuantity: decimal("available_quantity", { precision: 15, scale: 2 }).notNull(),
    unitCost: decimal("unit_cost", { precision: 15, scale: 2 }).notNull(),
    totalValue: decimal("total_value", { precision: 15, scale: 2 }).notNull(),
    lastUpdated: timestamp("last_updated").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxMaterial: index("idx_inventory_material").on(table.materialId),
    idxProject: index("idx_inventory_project").on(table.projectId),
    idxLocation: index("idx_inventory_location").on(table.location),
    idxBatch: index("idx_inventory_batch").on(table.batchNumber),
}));

// ==============================
// DOCUMENT MANAGEMENT
// ==============================

export const documents = pgTable("documents", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    documentNumber: varchar("document_number", { length: 100 }).unique().notNull(),
    type: varchar("type", { length: 100 }).notNull(),
    category: varchar("category", { length: 100 }),
    projectId: integer("project_id").references(() => projects.id),
    folderPath: varchar("folder_path", { length: 500 }),
    fileName: varchar("file_name", { length: 255 }),
    fileExtension: varchar("file_extension", { length: 10 }),
    fileSize: integer("file_size"),
    mimeType: varchar("mime_type", { length: 100 }),
    filePath: varchar("file_path", { length: 500 }),
    status: documentStatusEnum("status").default("DRAFT").notNull(),
    version: integer("version").default(1).notNull(),
    isConfidential: boolean("is_confidential").default(false).notNull(),
    tags: jsonb("tags").$defaultFn(() => []),
    metadata: jsonb("metadata").$defaultFn(() => ({})),
    ocrProcessed: boolean("ocr_processed").default(false).notNull(),
    ocrText: text("ocr_text"),
    createdBy: text("created_by").notNull().references(() => user.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxDocumentNumber: index("idx_documents_number").on(table.documentNumber),
    idxProject: index("idx_documents_project").on(table.projectId),
    idxType: index("idx_documents_type").on(table.type),
    idxCategory: index("idx_documents_category").on(table.category),
    idxStatus: index("idx_documents_status").on(table.status),
    idxCreatedBy: index("idx_documents_created_by").on(table.createdBy),
}));

export const documentVersions = pgTable("document_versions", {
    id: serial("id").primaryKey(),
    documentId: integer("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    fileName: varchar("file_name", { length: 255 }),
    filePath: varchar("file_path", { length: 500 }),
    fileSize: integer("file_size"),
    changes: text("changes"),
    createdBy: text("created_by").notNull().references(() => user.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxDocument: index("idx_doc_versions_document").on(table.documentId),
    idxVersion: index("idx_doc_versions_version").on(table.version),
    pk: primaryKey({ columns: [table.documentId, table.version] }),
}));

export const documentSignatures = pgTable("document_signatures", {
    id: serial("id").primaryKey(),
    documentId: integer("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    signatureType: varchar("signature_type", { length: 50 }).notNull(),
    signatureData: text("signature_data"),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    signedAt: timestamp("signed_at").$defaultFn(() => new Date()).notNull(),
    isValid: boolean("is_valid").default(true).notNull(),
    notes: text("notes"),
}, (table) => ({
    idxDocument: index("idx_doc_sigs_document").on(table.documentId),
    idxUser: index("idx_doc_sigs_user").on(table.userId),
    idxSignedAt: index("idx_doc_sigs_signed_at").on(table.signedAt),
}));

export const documentTemplates = pgTable("document_templates", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }),
    filePath: varchar("file_path", { length: 500 }),
    fields: jsonb("fields").$defaultFn(() => []),
    isActive: boolean("is_active").default(true).notNull(),
    createdBy: text("created_by").notNull().references(() => user.id),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxName: index("idx_doc_templates_name").on(table.name),
    idxCategory: index("idx_doc_templates_category").on(table.category),
}));

// ==============================
// AUDIT AND MONITORING
// ==============================

export const auditLogs = pgTable("audit_logs", {
    id: serial("id").primaryKey(),
    userId: text("user_id").references(() => user.id),
    action: auditActionEnum("action").notNull(),
    resource: varchar("resource", { length: 100 }).notNull(),
    resourceId: varchar("resource_id", { length: 100 }),
    oldValues: jsonb("old_values"),
    newValues: jsonb("new_values"),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    sessionId: text("session_id"),
    timestamp: timestamp("timestamp").$defaultFn(() => new Date()).notNull(),
    tableName: varchar("table_name", { length: 100 }),
    description: text("description"),
}, (table) => ({
    idxUser: index("idx_audit_user").on(table.userId),
    idxAction: index("idx_audit_action").on(table.action),
    idxResource: index("idx_audit_resource").on(table.resource),
    idxTimestamp: index("idx_audit_timestamp").on(table.timestamp),
    idxTableName: index("idx_audit_table_name").on(table.tableName),
}));

export const systemMetrics = pgTable("system_metrics", {
    id: serial("id").primaryKey(),
    metricName: varchar("metric_name", { length: 100 }).notNull(),
    metricValue: decimal("metric_value", { precision: 15, scale: 2 }).notNull(),
    metricUnit: varchar("metric_unit", { length: 50 }),
    tags: jsonb("tags").$defaultFn(() => ({})),
    timestamp: timestamp("timestamp").$defaultFn(() => new Date()).notNull(),
    source: varchar("source", { length: 100 }),
}, (table) => ({
    idxMetricName: index("idx_metrics_name").on(table.metricName),
    idxTimestamp: index("idx_metrics_timestamp").on(table.timestamp),
    idxSource: index("idx_metrics_source").on(table.source),
}));

// ==============================
// AI FEATURES
// ==============================

export const aiConversations = pgTable("ai_conversations", {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }),
    context: varchar("context", { length: 100 }),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxUser: index("idx_ai_conversations_user").on(table.userId),
    idxCreatedAt: index("idx_ai_conversations_created_at").on(table.createdAt),
}));

export const aiMessages = pgTable("ai_messages", {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id").notNull().references(() => aiConversations.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 20 }).notNull(), // 'user', 'assistant', 'system'
    content: text("content").notNull(),
    tokensUsed: integer("tokens_used"),
    modelUsed: varchar("model_used", { length: 100 }),
    metadata: jsonb("metadata").$defaultFn(() => ({})),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
}, (table) => ({
    idxConversation: index("idx_ai_messages_conversation").on(table.conversationId),
    idxCreatedAt: index("idx_ai_messages_created_at").on(table.createdAt),
}));

export const aiPredictions = pgTable("ai_predictions", {
    id: serial("id").primaryKey(),
    modelType: varchar("model_type", { length: 100 }).notNull(),
    input: jsonb("input").notNull(),
    prediction: jsonb("prediction").notNull(),
    confidence: decimal("confidence", { precision: 5, scale: 4 }),
    projectId: integer("project_id").references(() => projects.id),
    userId: text("user_id").references(() => user.id),
    actualOutcome: jsonb("actual_outcome"),
    isAccurate: boolean("is_accurate"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    validatedAt: timestamp("validated_at"),
}, (table) => ({
    idxModelType: index("idx_ai_predictions_model").on(table.modelType),
    idxProject: index("idx_ai_predictions_project").on(table.projectId),
    idxCreatedAt: index("idx_ai_predictions_created_at").on(table.createdAt),
}));

// Type exports for better TypeScript support
export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;

export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

export type Vendor = typeof vendors.$inferSelect;
export type NewVendor = typeof vendors.$inferInsert;

export type Material = typeof materials.$inferSelect;
export type NewMaterial = typeof materials.$inferInsert;

export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;