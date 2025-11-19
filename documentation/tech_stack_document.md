# Tech Stack Document

This document explains the technologies chosen for the Constructa Starter–based construction management system. Each section breaks down the tools and services used, and why they make the application reliable, secure, and user-friendly.

## Frontend Technologies

We build the user interface—the part you see and click—using modern, fast, and easy-to-customize tools:

- **Next.js 15 (App Router)**
  • Provides server-side rendering and React Server Components for fast initial load and SEO-friendly pages.  
- **React with TypeScript**
  • Ensures type safety at every step, reducing runtime errors and making the code easier to maintain.  
- **Tailwind CSS v4**
  • A utility-first CSS framework that speeds up styling and keeps designs consistent.  
- **shadcn/ui**
  • A library of pre-built, customizable React components (Cards, Tables, Forms, Dialogs) that match Tailwind’s style.  
- **next-themes**
  • Manages light/dark mode automatically, giving users a comfortable experience day or night.  
- **Lucide React**
  • A simple set of icons that integrate seamlessly with React components.

These choices let us rapidly build professional-looking dashboards, forms, and tables—while keeping performance high and code easy to update.

## Backend Technologies

Behind the scenes, the application needs to handle data, enforce permissions, and run business logic. We use:

- **Better Auth**
  • Handles sign-up, sign-in, session management, and forms the basis for our Role-Based Access Control (RBAC).  
- **Next.js API Routes**
  • Let us define serverless endpoints right alongside the frontend code, simplifying deployment and sharing types.  
- **Drizzle ORM**
  • A type-safe, schema-first ORM for PostgreSQL. It prevents SQL injection and keeps database queries reliable.  
- **PostgreSQL**
  • A robust relational database that handles complex queries and transactions for projects, finances, and logistics.

Together, these components power features like user authentication, project dashboards, financial reporting, and inventory tracking—while ensuring data integrity and security.

## Infrastructure and Deployment

We chose infrastructure and deployment strategies that keep the system reliable, scalable, and easy to maintain:

- **Docker (Standalone Build Output)**
  • Packages the application into consistent containers for development, testing, and production.  
- **Hosting Platform (e.g., Vercel or AWS ECS)**
  • Deploys the Next.js app globally with auto-scaling and zero-downtime updates.  
- **CI/CD Pipeline (e.g., GitHub Actions)**
  • Automates testing, builds, and deployments on each code change, reducing manual errors.  
- **Version Control (Git & GitHub)**
  • Tracks all code changes, supports collaboration, and integrates with CI/CD tools.

This setup ensures new features and fixes can be rolled out quickly—without surprises in production.

## Third-Party Integrations

To extend functionality without reinventing the wheel, we connect to specialized services:

- **Cloud Storage (AWS S3, Google Cloud Storage, or Cloudflare R2)**
  • Stores and serves large files (drawings, contracts, forms) securely and at scale.  
- **OCR & Document Processing (Google Document AI or AWS Textract)**
  • Extracts text and data from uploaded PDFs or images for intelligent document workflows.  
- **Digital Signatures (DocuSign or Dropbox Sign)**
  • Manages sending, signing, and tracking legally binding documents.  
- **AI Assistant (Google Gemini API)**
  • Powers a chat interface that answers project questions and offers insights in natural language.  
- **Gantt Chart Libraries (dhtmlx-gantt or Frappe Gantt)**
  • Visualize project timelines and dependencies directly in the browser.

These integrations enrich the platform with advanced capabilities—while keeping our core code focused on construction management logic.

## Security and Performance Considerations

Protecting user data and delivering a smooth experience are top priorities:

- **Role-Based Access Control (RBAC)**
  • Built with Better Auth plus custom middleware to ensure users only see and do what their role permits.  
- **Audit Trails**
  • Logs key events (logins, task updates, purchase orders) in the database for compliance and troubleshooting.  
- **Drizzle ORM Type Safety**
  • Prevents common SQL injection vulnerabilities and ensures queries match the database schema.  
- **Server-Side Rendering & Caching**
  • Next.js Server Components fetch data on the server for faster initial loads, and we use built-in caching for repeat requests.  
- **Database Transactions**
  • Wrap multi-step operations (e.g., creating journal entries) in transactions to guarantee all-or-nothing consistency.

Combined, these measures deliver a secure environment and keep pages snappy—even under load.

## Conclusion and Overall Tech Stack Summary

Our chosen technologies form a solid, modern foundation for a comprehensive construction management system that is:

- **User-Friendly:** Fast, responsive interfaces with ready-made UI components and easy light/dark switching.  
- **Reliable:** Type-safe code, protected routes, audit logs, and transactional database operations.  
- **Scalable:** Containerized builds, global hosting, and automated CI/CD pipelines.  
- **Extensible:** Modular design that lets us add new modules—AI chat, predictive analytics, OCR workflows—without disrupting the core.

Key strengths include full TypeScript safety from UI to database, seamless server-side rendering with Next.js, and a rich set of integrations for documents, signatures, and AI. Together, these choices ensure the platform meets the needs of project managers, accountants, engineers, and site supervisors—today and as the system grows.