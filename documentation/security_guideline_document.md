# Constructa Starter Security Guideline Document

## 1. Introduction
This document provides security guidelines for the `constructa-starter` codebase as you extend it into a full-featured Construction Management System. It outlines security principles, module-specific controls, and recommended best practices to ensure a robust, resilient, and secure application.

### 1.1 Scope
- Applies to all new and existing code, configurations, infrastructure, and deployed environments.  
- Covers authentication, access control, data protection, API security, web application hygiene, infrastructure hardening, and dependency management.

### 1.2 Core Security Principles
- **Security by Design:** Integrate security from day one.  
- **Least Privilege:** Grant minimal permissions to users and services.  
- **Defense in Depth:** Layer security controls so one failure doesn’t lead to compromise.  
- **Input Validation & Output Encoding:** Treat all external inputs as untrusted.  
- **Fail Securely:** Avoid exposing sensitive information on errors.  
- **Secure Defaults:** Default configurations must favor security.

---

## 2. Authentication & Access Control
### 2.1 Role-Based Access Control (RBAC)
- Extend your `users` table (`db/schema/auth.ts`) with a `role` field (e.g., `ADMIN`, `PROJECT_MANAGER`, `ACCOUNTANT`, `SITE_ENGINEER`).  
- Implement server-side middleware (`/middleware.ts`) to verify roles on every protected route.  
- Protect API routes under `/api/*` based on role privileges.

### 2.2 Secure Authentication Flows
- Use **Better Auth** with strong password policies (minimum length, complexity, rotation).  
- Hash passwords with Argon2 or bcrypt, using a unique salt per user.  
- Enforce MFA for high-privilege roles (ADMIN, ACCOUNTANT).

### 2.3 Session & Token Security
- If using JWTs: select a secure algorithm (e.g., HS256 or RS256), validate `exp`, rotate keys periodically.  
- Set cookies to `HttpOnly`, `Secure`, `SameSite=Strict`.  
- Enforce idle and absolute session timeouts.  
- Provide a secure logout endpoint that invalidates sessions/tokens.

---

## 3. Module-Specific Security Controls

### 3.1 Security & Monitoring
- **Audit Trail:** Log critical events (login attempts, role changes, PO creation) to an append-only table.  
- **Log Sanitization:** Avoid PII in logs; mask sensitive fields.  
- **Monitoring & Alerts:** Integrate with SIEM or cloud logging to flag repeated failed logins or privilege escalations.

### 3.2 Project Management
- **Input Validation:** Use `zod` or similar on all project and task payloads.  
- **Prevent Injection:** Utilize Drizzle ORM’s parameterized queries to avoid SQL injection.  
- **Data Access Control:** Verify that the authenticated user has permission to view or modify the specified projectased on ownership or assigned role.

### 3.3 Finance & Accounting
- **Precision & Transactions:** Wrap multi-step operations (journal entries, period closings) in DB transactions to maintain integrity.  
- **Least Privilege DB User:** Create a dedicated finance DB user whose permissions are restricted to finance tables only.  
- **Data Encryption:** Encrypt sensitive financial fields (e.g., budget thresholds) at rest if required by policy.

### 3.4 Logistics & Materials Management
- **File Upload Security:** If uploading attachments (e.g., vendor invoices), validate file type and size, store files outside the webroot or in a locked bucket (e.g., S3 with least-privileged IAM role).  
- **Path Traversal Prevention:** Sanitize filenames and use a UUID-based storage path.  
- **Workflow Authorization:** Ensure only authorized roles can advance purchase order statuses.

### 3.5 Document Management & Processing
- **Secure Storage & Access:** Use signed URLs for S3/R2. URLs must expire quickly (e.g., 15 minutes).  
- **OCR & Serverless Functions:** Run OCR in isolated functions with restricted IAM roles.  
- **Digital Signature Integration:** Store only certificate references or signed hashes, not raw PII in logs.

### 3.6 AI Assistant & Predictive Analytics
- **API Proxy:** Expose the Google Gemini API only through a secure Next.js API route that validates user permissions and rate limits requests.  
- **Input Sanitization:** Strip malicious content from user prompts.  
- **Throttling & Quotas:** Prevent abuse of AI endpoints with per-user rate limits.

---

## 4. Input Handling & Output Encoding
- Validate all JSON, form, and query parameters server-side.  
- Encode any dynamic content rendered in React to prevent XSS.  
- Implement a strict Content Security Policy (CSP) with `script-src 'self'` and SRI for third-party assets.  
- Use anti-CSRF tokens on state-changing forms and API calls.

---

## 5. Data Protection & Privacy
- Enforce HTTPS (TLS 1.2+) for all client-server traffic.  
- Encrypt sensitive data at rest using AES-256 where required.  
- Securely manage secrets via a vault (AWS Secrets Manager, HashiCorp Vault), not environment variables in plaintext.  
- Mask PII in logs, API responses, and error messages.

---

## 6. API & Service Security
- Use RESTful best practices: enforce correct HTTP verbs and status codes.  
- Implement rate limiting and request throttling on all endpoints (e.g., via middleware).  
- Restrict CORS to trusted origins only.  
- Version your API (`/api/v1/projects`, `/api/v2/finance`).

---

## 7. Web Application Security Hygiene
- Set security headers:  
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`  
  - `X-Content-Type-Options: nosniff`  
  - `X-Frame-Options: DENY`  
  - `Referrer-Policy: no-referrer`  
- Disable debug endpoints and stack traces in production.  
- Avoid storing tokens or PII in `localStorage` or `sessionStorage`.

---

## 8. Infrastructure & Configuration Management
- Harden OS and container images: remove unnecessary packages, disable root login.  
- Rotate SSH keys and API credentials regularly.  
- Use an allow-list for inbound ports; close all unused ports.  
- Automate patching of base images and dependencies.  
- Enforce least-privileged IAM roles for cloud services.

---

## 9. Dependency Management
- Vet and lock all dependencies (use `package-lock.json`).  
- Integrate an SCA tool (e.g., Snyk, Dependabot) into your CI pipeline to catch CVEs.  
- Audit transitive dependencies before upgrades.  
- Limit the use of large third-party libraries; prefer minimal, well-maintained packages.

---

## 10. CI/CD & DevOps Security
- Run static code analysis and linting (including security linters).  
- Execute automated tests, including security tests (e.g., OWASP ZAP for dynamic scanning).  
- Store deployment credentials in vaulted secrets.  
- Require peer reviews for configuration and infrastructure changes.

---

## 11. Ongoing Maintenance & Monitoring
- Schedule periodic security assessments and penetration tests.  
- Monitor logs and metrics for anomalous behaviors (e.g., spikes in failed logins).  
- Keep dependencies and infrastructure components up to date.  
- Maintain an incident response plan and run regular drills.

---

By following these guidelines—rooted in secure design principles—you will transform the `constructa-starter` into a robust, compliant, and trustworthy Construction Management System.