# Backend Structure Document

This document outlines the backend setup for the Constructa construction management platform. It’s written in everyday language to give a clear picture of how the system is built, hosted, secured, and maintained.

## Backend Architecture

### Overview
- We use Next.js 15 with the App Router as the backbone. It gives us server-side rendering, API routes, and server components out of the box.
- Business logic lives in a `lib/` folder (service layer), keeping our API endpoints and components clean.
- Data access is handled by Drizzle ORM, which ties TypeScript types directly to our PostgreSQL tables.
- We follow a modular, “feature-by-feature” structure: each major module (Security, Projects, Finance, Logistics, Documents, AI) gets its own folder under `app/` and `db/schema/`.

### Design Patterns & Frameworks
- **Separation of Concerns**: UI in `app/`, business logic in `lib/`, and data models in `db/`.
- **RESTful API Routes**: Defined under `pages/api/` or `app/api/` for each feature.
- **Middleware-Based RBAC**: A custom Next.js middleware inspects user roles and guards routes accordingly.
- **Server Components**: Fetch data directly on the server for dashboards and reports, reducing client bundle size and improving load times.

### Scalability, Maintainability, Performance
- **Scalability**: Next.js can scale horizontally (serverless or containerized) and PostgreSQL can be deployed in a clustered setup (read replicas).
- **Maintainability**: Module-based folders and clear layer separation make it easy to onboard new developers and add features.
- **Performance**: Server Components, query caching (with Redis), and a CDN for static assets ensure snappy responses and low latency.

## Database Management

### Technologies Used
- **Type**: Relational (SQL)
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM for type-safe queries and automated migrations
- **Caching**: Redis (optional layer for hot data)

### Data Handling
- **Connections**: Managed via a connection pool. Environment variables store credentials.
- **Migrations**: Drizzle’s migration tool tracks schema changes in version control.
- **Backups**: Automated daily snapshots (AWS RDS or equivalent).
- **Access Patterns**: Read-heavy dashboards use cached or read-replica queries; write operations go to the primary database.

## Database Schema

Below is a simplified, human-readable overview of our core tables. You can find full SQL scripts in `db/migrations/`.

### Users & Security Tables
- **Users**: id, email, password_hash, role (ADMIN, PROJECT_MANAGER, ACCOUNTANT, SITE_ENGINEER), created_at, updated_at
- **AuditLogs**: id, user_id, action (LOGIN, CREATE_TASK, UPDATE_PO), target_type, target_id, timestamp

### Project Management Tables
- **Projects**: id, name, description, start_date, end_date, status, created_at, updated_at
- **Tasks**: id, project_id, title, description, status, start_date, end_date, assigned_to (user_id), created_at, updated_at
- **WBSItems**: id, task_id, name, order, created_at

### Finance & Accounting Tables
- **ChartOfAccounts**: id, code, name, type (ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE), created_at
- **JournalEntries**: id, date, description, created_at
- **Transactions**: id, journal_entry_id, account_id, amount (numeric), type (DEBIT/CREDIT)
- **AccountsPayable** / **AccountsReceivable**: id, party_name, amount_due, due_date, status, created_at

### Logistics & Materials Tables
- **Vendors**: id, name, contact_info, created_at
- **Materials**: id, vendor_id, sku, name, unit_price, created_at
- **MaterialRequests**: id, project_id, material_id, quantity, status, requested_by (user_id), created_at, updated_at
- **PurchaseOrders**: id, request_id, order_date, status, total_amount, created_at, updated_at
- **GoodsReceipts**: id, purchase_order_id, received_date, quantity_received, created_at

### Document Management Tables
- **Documents**: id, project_id (nullable), task_id (nullable), file_key (S3/R2), type (CONTRACT, INVOICE, DRAWING), uploaded_by, uploaded_at

### Sample SQL (PostgreSQL)
```sql
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT now(),
  updated_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE projects (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  start_date  DATE,
  end_date    DATE,
  status      TEXT,
  created_at  TIMESTAMP DEFAULT now(),
  updated_at  TIMESTAMP DEFAULT now()
);
-- Additional tables follow the same pattern.
```

## API Design and Endpoints

We expose a set of RESTful API endpoints under `app/api/`:

### Authentication & Security
- **POST /api/auth/signup**: Register a new user
- **POST /api/auth/login**: Log in and receive a session cookie or token
- **GET /api/auth/me**: Fetch current user info
- **All secured routes**: Protected via RBAC middleware

### Project Management
- **GET /api/projects**: List all projects
- **GET /api/projects/:id**: Project details
- **POST /api/projects**: Create a project
- **PUT /api/projects/:id**: Update a project
- **DELETE /api/projects/:id**: Delete a project
- **GET /api/projects/:id/tasks**: List tasks for a project
- **POST /api/projects/:id/tasks**: Create a task

### Finance & Accounting
- **GET /api/finance/accounts**: Chart of Accounts
- **POST /api/finance/journal-entries**: Create a journal entry (with transactions)
- **GET /api/finance/transactions**: List transactions
- **PUT /api/finance/close-period**: Close accounting period

### Logistics & Materials
- **GET /api/logistics/vendors**
- **POST /api/logistics/vendors**
- **POST /api/logistics/material-requests**
- **GET /api/logistics/material-requests/:id**
- **POST /api/logistics/purchase-orders**
- **POST /api/logistics/goods-receipts**

### Document Management
- **GET /api/documents/signed-url?type=upload**: Generate upload URL
- **POST /api/documents**: Register document metadata after upload
- **GET /api/documents/:id**: Get document info or download URL

### AI Assistant
- **POST /api/ai/chat**: Send user prompt, stream response from Google Gemini API

## Hosting Solutions

- **Platform**: Vercel for Next.js frontend & API routes (serverless) or containerized on AWS ECS/EKS.
- **Database**: AWS RDS (PostgreSQL) with read replicas and automated backups.
- **File Storage**: AWS S3 (or Cloudflare R2) for documents.
- **CDN**: Vercel’s built-in CDN or AWS CloudFront for serving static assets.

Benefits:
- High availability and auto-scaling
- Pay-as-you-go cost model
- Built-in SSL/TLS and DDoS protection

## Infrastructure Components

- **Load Balancer**: Managed by Vercel or AWS Application Load Balancer for ECS/EKS
- **Caching**: Redis (Elasticache) for session data and hot queries
- **CDN**: For all static assets (CSS, JS, images, documents)
- **Message Queue (Optional)**: Amazon SQS or RabbitMQ for background jobs (e.g., OCR processing)
- **Serverless Functions**: Vercel Functions or AWS Lambda for OCR/AI tasks

## Security Measures

- **Authentication**: Better Auth library with secure cookies or JWT
- **Authorization**: Role-Based Access Control (RBAC) via Next.js middleware
- **Data Encryption**: TLS in transit, AES-256 at rest (RDS & S3)
- **Input Validation**: Drizzle ORM protects against SQL injection; server-side validation for all API inputs
- **Rate Limiting & Throttling**: API gateway rules to prevent abuse
- **Audit Logs**: Capture critical events in `AuditLogs` table for compliance
- **Secrets Management**: Store credentials in environment variables or AWS Secrets Manager

## Monitoring and Maintenance

- **Logging**: Pino or Winston to record application logs, shipped to a central service (Datadog, Splunk)
- **Error Tracking**: Sentry for real-time error alerts
- **Performance Monitoring**: Datadog APM or New Relic for tracing slow requests
- **Uptime Checks**: Automated health checks (Pingdom or UptimeRobot)
- **Database Monitoring**: RDS Performance Insights, slow-query logs
- **Maintenance**:
  - Scheduled updates to dependencies
  - Regular backup verification
  - Drizzle ORM migrations for schema changes

## Conclusion and Overall Backend Summary

The backend for Constructa is built on a proven, modular stack (Next.js, TypeScript, PostgreSQL, Drizzle ORM) and designed to handle the complexity of construction project management. Each module—Security, Projects, Finance, Logistics, Documents, AI—is clearly separated, making development and maintenance straightforward. By hosting on Vercel/AWS and using managed services (RDS, S3, Redis), we achieve reliability, scalability, and cost efficiency. Robust security, thorough monitoring, and automated maintenance practices ensure user data is protected and the platform stays healthy over time. This setup directly supports fast iteration, strong performance, and a seamless user experience for construction teams.
