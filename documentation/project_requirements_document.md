# Project Requirements Document (PRD)

## 1. Project Overview

Constructa is a full-stack, web-based Construction Management System built on the `constructa-starter` boilerplate. Its purpose is to provide general contractors, project managers, accountants, and site engineers with a single platform that consolidates security & monitoring, project tracking, finance & accounting, logistics & materials management, document processing, and an AI-powered assistant. By leveraging Next.js, TypeScript, Drizzle ORM, and a modern UI component library, Constructa aims to streamline daily operations, reduce data fragmentation, and improve decision-making in real time.

We’re building Constructa to solve the problem of scattered tools and manual data reconciliation in construction projects. Key objectives for the first release include:

• Establishing secure, role-based access control (RBAC) and audit trails for compliance.  
• Delivering a protected dashboard with real-time metrics on tasks, budgets, and material status.  
• Enabling core modules (Projects, Finance, Logistics, Documents) with CRUD workflows.  
• Providing a basic AI chat assistant for natural‐language queries.  

Success will be measured by: reliable user authentication and permissions, sub-2-second page loads on dashboards, accurate data updates in all modules, and positive feedback from pilot users on usability and performance.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1)

• User authentication & RBAC (roles: ADMIN, PROJECT_MANAGER, ACCOUNTANT, SITE_ENGINEER)  
• Audit logging for key events (login attempts, data changes)  
• Protected dashboard showing high-level project metrics  
• Project Management: create/edit/delete projects, tasks, WBS items, Gantt chart view  
• Finance & Accounting: basic chart of accounts, journal entries, transactions, trial balance  
• Logistics & Materials: vendor setup, material requests, purchase orders, goods receipts  
• Document Management: file upload/download via signed URLs, basic OCR integration  
• AI Assistant: chat interface calling Google Gemini for project queries  
• Responsive UI with light/dark theming

### Out-of-Scope (Planned for Later)

• Advanced predictive analytics (cost overrun/schedule delay forecasting)  
• Full digital signature workflows (DocuSign/Dropbox Sign integration)  
• Multi-tenant or white-label capabilities  
• Mobile-native apps (iOS/Android)  
• In-depth budget variance analysis and fixed asset depreciation  
• Offline mode or local data caching  

## 3. User Flow

When a new user arrives, they land on the public sign-up/sign-in page powered by Better Auth. After they register or log in, a middleware checks their role and routes them to the protected `/dashboard`. The dashboard layout features a left sidebar (navigation links to Projects, Finance, Logistics, Documents, AI Assistant) and a main content area displaying summary cards (e.g., Active Projects, Budget Utilization, Pending Material Orders).

Clicking **Projects** loads a server-rendered list of projects fetched via Drizzle ORM from PostgreSQL. From there, the user can open a project, which navigates to `/projects/[id]`. Inside a project, they see tabs or sidebar links for Tasks (with a Gantt chart), Finance (journal entries list), Logistics (PO status), and Documents (uploaded files). Creating a new entity (task, journal entry, PO, document, or AI query) opens a `shadcn/ui` dialog or multi-step form. Submissions post to Next.js API routes, which run business logic, write to the database, and then redirect or stream updates back to the UI.

## 4. Core Features

• Authentication & RBAC  
  – Sign-up/sign-in, password hashing, session management  
  – Middleware that enforces route permissions by role  

• Audit Logging  
  – Database tables capturing user actions (CREATE, UPDATE, DELETE)  

• Dashboard  
  – Real-time summary cards and charts  
  – Data fetched using Next.js Server Components  

• Project Management  
  – CRUD for projects, tasks, WBS items  
  – Gantt chart integration (e.g., Frappe Gantt)  

• Finance & Accounting  
  – Schemas for chart_of_accounts, journal_entries, transactions  
  – Double-entry logic wrapped in DB transactions  

• Logistics & Materials  
  – CRUD for vendors, materials, material_requests, purchase_orders, goods_receipts  
  – Multi-step procurement workflows  

• Document Management  
  – Secure file upload/download via signed URLs (AWS S3 / R2)  
  – OCR processing using serverless functions and Google Document AI or AWS Textract  

• AI Assistant  
  – Chat UI component streaming responses from Google Gemini  

## 5. Tech Stack & Tools

• Frontend: Next.js 15 (App Router), TypeScript, Tailwind CSS v4, `shadcn/ui`, `lucide-react`, `next-themes`  
• Backend: Next.js API routes, Drizzle ORM, PostgreSQL  
• Auth: Better Auth library, NextAuth-style sessions  
• AI: Google Gemini API for chat assistant  
• OCR: Google Document AI or AWS Textract via serverless functions (Vercel/AWS Lambda)  
• CI/CD & Deploy: Vercel or Docker containers  
• IDE/Plugins: VS Code, Drizzle VS Code extension, Tailwind IntelliSense, Prisma VS Code snippets (where helpful)

## 6. Non-Functional Requirements

• Performance:  
  – Dashboard and project pages should load in under 2 seconds on a 4G connection  
  – API response times under 300 ms for CRUD operations  

• Security & Compliance:  
  – OWASP Top 10 protections (CSRF, XSS, SQL Injection prevention via Drizzle ORM)  
  – Role-based access control enforced on both server and client  
  – Audit trails for all critical actions  
  – GDPR-compatible data handling and user data export/delete

• Scalability & Reliability:  
  – Horizontal scaling for stateless API routes  
  – Backups of PostgreSQL database daily, with point-in-time recovery  

• Usability & Accessibility:  
  – WCAG 2.1 AA compliant UI components  
  – Responsive design for tablet and desktop  
  – Consistent theming and form validation feedback

## 7. Constraints & Assumptions

• The Google Gemini API and document-processing services are available and have sufficient quota.  
• PostgreSQL database hosted in a managed service (e.g., AWS RDS, PlanetScale).  
• Users will have reliable Internet access (no offline first requirement).  
• Roles and permission rules are defined up front; changes require schema migration.  
• Gantt chart library choice supports React Server Components or can be loaded client-side.

## 8. Known Issues & Potential Pitfalls

• API Rate Limits: AI and OCR services may throttle requests. Mitigate by caching frequent prompts and batching file OCR.  
• Database Migrations: Adding new enum roles or financial fields requires careful migration scripts—use Drizzle’s migration tooling.  
• Gantt Integration: Some chart libraries are not SSR-friendly. If issues arise, render the chart client-side only.  
• Large File Uploads: Signed URLs must have size limits and progress tracking. Implement client-side chunking for >50 MB files.  
• Complex Transactions: Finance operations must use DB transactions to avoid partial writes; test edge cases thoroughly.

---

This PRD is designed to guide the AI model in generating subsequent technical documents—Tech Stack details, Frontend Guidelines, Backend Structure, API specifications—without ambiguity or missing information. All core requirements and constraints have been explicitly laid out to serve as the definitive reference for Constructa’s development.