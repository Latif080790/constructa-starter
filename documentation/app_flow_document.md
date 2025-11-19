# App Flow Document

## Onboarding and Sign-In/Sign-Up

When a brand-new user visits the app, they land on a clean introduction page that highlights the core benefits of the construction management system. From there, they can choose to create an account by clicking the prominent “Sign Up” button. Signing up requires entering an email address and password or selecting a social login option such as Google. After providing the required information, the user receives a verification email with a link to confirm their address. Once confirmed, they are taken to a first-time setup screen to enter basic profile details, such as full name and company name. At any point during sign-up or sign-in, the user can select the “Forgot Password” link. This page prompts them to enter their registered email address and sends them a secure reset link. Following that link takes them to a password reset form where they choose a new password. Users can also sign out at any time by clicking the profile icon in the top navigation bar and choosing “Sign Out,” which returns them to the landing page.

## Main Dashboard or Home Page

Upon successful sign-in, users arrive at the main dashboard, which serves as the home base of the application. The dashboard features a side navigation bar on the left with icons and labels for each major module: Projects, Finance, Logistics, Documents, AI Assistant, and Settings. Across the top there is a header that shows the current project context, a notifications bell, and the user’s profile avatar. The central area displays customizable widgets, such as upcoming tasks, recent financial transactions, open purchase orders, and a mini chat box for the AI assistant. From this dashboard, the user can click any module link in the sidebar to navigate to the detailed pages for that area of the application.

## Detailed Feature Flows and Page Transitions

### Project Management Module

Clicking the Projects module in the sidebar brings the user to a list of all active projects. Each project appears in a table with columns for project name, status, start and end dates, and key metrics. The user can initiate creating a new project by clicking the “New Project” button, which opens a form asking for project title, description, client, and timeline. Submitting the form returns the user to the project list, where the new entry appears. Selecting an existing project row navigates to a project detail page under the path `/projects/[id]`. On this page, the user sees tabs for Overview, Tasks, Gantt Chart, and Team. The Tasks tab shows a table of tasks with options to add, edit, or delete tasks. When the user clicks “Add Task”, a dialog appears with fields for task name, assignee, due date, and dependencies. Saving the task closes the dialog and refreshes the list. The Gantt Chart tab renders an interactive timeline component, where the user can drag task bars to adjust dates. All changes trigger live updates to the database.

### Finance & Accounting Module

Navigating to the Finance section loads an overview page that displays account balances, recent journal entries, and budget summaries. A “New Journal Entry” button opens a multi-line form allowing the user to add debit and credit lines. When the user saves the entry, the app validates that total debits equal total credits, then writes the transaction to the database and shows a success message. In the Accounts Payable page, users see pending bills and can click an invoice to view details or mark it as paid, which prompts a confirmation modal. All finance pages include breadcrumb navigation to return quickly to the main dashboard.

### Logistics & Materials Management Module

Within Logistics, the user first lands on a dashboard of open material requests. They can click “Create Request” to launch a multi-step form that captures project, material type, quantity, vendor, and expected delivery date. Each step has next and back controls for smooth navigation. On form completion, the system generates a new purchase order entry in the Purchase Orders tab. In that tab, the user can filter by status, view order details on a separate PO page, or mark orders as “Received” by uploading a receipt document and confirming quantities. Status updates automatically refresh inventory counts.

### Document Management & Processing Module

Clicking Documents opens a file repository view showing folders organized by project. The user can click an upload area to select files or drag and drop, which triggers signed URL generation behind the scenes for secure cloud storage. Once a file is uploaded, a background process invokes OCR and data extraction. The user sees a progress indicator until the document is fully indexed. For digital signature workflows, selecting a document presents an option to send for signature, which opens a form to choose signers and set signing order. After submission, the document status changes to “Awaiting Signature” and the user can track its progress on the same page.

### AI Assistant & Predictive Analytics Module

When the user selects the AI Assistant from the sidebar, a chat interface slides in from the right. The user types a question about project status, budget forecasts, or material needs. Each message sends a request to a secure Next.js API route that communicates with the Google Gemini API. Responses appear in real time as a streamed typing effect within the chat window. Although predictive analytics is a future feature, preliminary endpoints allow the user to request simple forecasts based on historical cost and time data. The assistant provides charts and recommendations inline.

## Settings and Account Management

Accessing Settings from the sidebar opens the account preferences page. The user sees sections for Profile, Security, Notifications, and Billing. In Profile, they can update their name, email, password, and avatar. The Security tab allows enabling two-factor authentication by scanning a QR code with an authenticator app. The Notifications tab lists email and in-app alert preferences with toggle controls. If the user has a subscription plan, the Billing section displays current plan details, payment method, and renewal date, along with a button to update payment information. Saving changes in any section shows a confirmation banner, and a navigation link at the top of Settings returns the user to the main dashboard.

## Error States and Alternate Paths

If a user enters incorrect login credentials, an inline error message appears above the form. During form submissions, such as project creation or journal entry, validation errors highlight the offending fields with explanatory text. If the user loses internet connectivity, a persistent banner at the top notifies them of offline mode. Attempting to access a protected route without proper permissions shows an “Access Denied” page with a link back to the dashboard. For any uncaught server errors, a friendly error page outlines that something went wrong and provides a button for returning home.

## Conclusion and Overall App Journey

From the moment a new user lands on the introduction page to their daily workflow of managing projects, finances, materials, documents, and AI support, this app guides them smoothly from one area to the next. The onboarding process ensures secure, role-based access. The main dashboard provides a clear entry point to each core feature. Detailed pages and forms support the essential tasks of a construction management team. Settings and account pages let users customize their experience, while error handling keeps them on track during unexpected issues. Altogether, the user moves seamlessly from signing up to driving projects forward, making the completion of tasks, reporting, and decision-making an intuitive, unified experience.