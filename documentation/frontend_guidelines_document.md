# Frontend Guideline Document

This document outlines the frontend setup, architecture, and best practices for the Constructa-based Construction Management System. It’s written in everyday terms so that anyone—technical or non-technical—can understand how the frontend is built, why certain choices were made, and how to maintain and grow it.

## 1. Frontend Architecture

### 1.1 Overall Structure
- Framework: **Next.js 15** using the App Router. This gives us built-in server-side rendering (SSR), file-based routing, and a clear separation between server and client code.
- Language: **TypeScript** across the board for type safety.
- UI Library: **React** with **shadcn/ui** components (cards, tables, dialogs, forms) for consistent, reusable elements.
- Styling: **Tailwind CSS v4**, a utility-first approach for rapid styling and small final bundles.
- Theming: **next-themes** to toggle light/dark modes at runtime.
- Icons: **Lucide React**, a modern, tree-shakable icon set.

### 1.2 Scalability, Maintainability, Performance
- **Modular folder structure** (`/app`, `/components`, `/lib`, `/db`) keeps code organized by feature and responsibility.
- **Server Components** in Next.js reduce client JS bundle size by rendering static or data-driven parts on the server.
- **Type-safe data layer**: Server Components fetch data via Drizzle ORM and PostgreSQL, ensuring consistency between backend and frontend.
- **Reusable UI primitives** (`shadcn/ui`) minimize duplication and speed up new feature development.
- **Automatic code splitting** by Next.js ensures only the code needed for each page is sent to the user.

## 2. Design Principles

### 2.1 Key Principles
1. **Usability**: Interfaces should be intuitive, with clear labels, consistent spacing, and predictable interactions.
2. **Accessibility**: Follow WCAG guidelines—semantic HTML, proper alt text, keyboard navigation, and ARIA roles where needed.
3. **Responsiveness**: Designs adapt smoothly from mobile to desktop using Tailwind’s responsive utilities.
4. **Performance-first**: Minimize bundle sizes, defer non-critical scripts, and use SSR/ISR where possible.

### 2.2 Applying the Principles
- **Forms and Tables** use consistent layouts (aligned labels, clear feedback on errors, focus outlines).
- **Color contrast** meets AA standards; themes switch without breaking readability.
- **Mobile-first approach**: Build breakpoints starting at small screens and enhance for larger devices.
- **Feedback loops**: Loading spinners, success/error toasts, and disabled states on buttons during processing.

## 3. Styling and Theming

### 3.1 Styling Approach
- **Utility-first** with **Tailwind CSS v4**—most styling via pre-defined classes, minimizing custom CSS.
- **Component-level styles**: For highly customized UI parts, use scoped CSS modules or Tailwind’s `@apply` directive.
- **No BEM/SMACSS**—we rely on Tailwind’s atomic classes instead of verbose naming conventions.

### 3.2 Theming
- **Light/Dark modes** handled by **next-themes**. User preference is stored in `localStorage` and can follow system settings.
- Theme-neutral component styles; color variables (CSS custom properties) switch at the root level.

### 3.3 Visual Style
- Style: **Modern Flat** with subtle shadows on cards for depth.
- Glassmorphism: Minimal use—only on select dashboard overlays where a soft blur enhances focus.

### 3.4 Color Palette
| Role         | Name           | Hex      |
| ------------ | -------------- | -------- |
| Primary      | Blue           | #2C7BE5  |
| Secondary    | Slate          | #64748B  |
| Accent       | Teal           | #14B8A6  |
| Background   | Light Gray     | #F8FAFC  |
| Surface      | White           | #FFFFFF  |
| Surface Dark | Dark Gray      | #1E293B  |
| Success      | Green          | #10B981  |
| Warning      | Amber          | #F59E0B  |
| Error        | Red            | #EF4444  |

### 3.5 Typography
- **Font Family**: Inter (system‐fallback: `sans-serif`).
- **Headings**: Modular scale—`text-2xl`, `text-xl`, `text-lg`.
- **Body**: `text-base` (1rem) with `leading-relaxed` for readability.

## 4. Component Structure

- **Folder layout**: `/components` split into `/components/ui` (generic building blocks) and `/components/modules` (feature-specific bits).
- **Reusable**: Every UI piece—buttons, form inputs, tables—lives as a standalone component with clearly defined props.
- **Atomic approach**: Small, testable pieces composed into larger views (e.g., `<ProjectCard>` uses `<Avatar>`, `<StatusBadge>`, `<Typography>`).
- **Advantages**: Easy to update a single source of truth (e.g., changing button styles in one place), faster onboarding for new developers, and simpler testing.

## 5. State Management

- **Data fetching & caching**: Handled by Next.js Server Components and built-in fetch utilities—no external client cache library needed for most cases.
- **Client state**: For interactive widgets (e.g., modals, form inputs), use React’s `useState` and `useReducer`.
- **Global state**: Minimal and handled via React **Context API**—for example, theme context (light/dark) or current user info from Better Auth.
- **Avoid Redux unless** you have very large, complex client-side state; Context + hooks are sufficient here.

## 6. Routing and Navigation

- **File-based routing** in `/app`: Each folder under `/app` maps to a route.
- **Layouts**: Shared UI (sidebar, header) lives in `layout.tsx` at the root or in route groups (e.g., `/app/(dashboard)/layout.tsx`).
- **Dynamic routes**: `/app/projects/[id]/page.tsx` for individual project views.
- **Linking**: Use Next.js `<Link>` component for pre-fetching and client-side transitions.
- **Protected routes**: Middleware (`middleware.ts`) checks user roles via Better Auth before rendering sensitive pages.

## 7. Performance Optimization

1. **Server Components** for data-heavy pages: Reduces client JS.
2. **Code splitting**: Next.js automatically splits by route; use `next/dynamic` to lazy-load large components (e.g., Gantt charts).
3. **Image optimization**: `<Image>` component with built-in resizing and lazy-loading.
4. **Tailwind JIT**: Only the CSS you use is shipped.
5. **Caching**: SSR pages can use `revalidate` to enable Incremental Static Regeneration for semi-static data (like dashboards that update every minute).
6. **Asset compression**: Gzip/Brotli on production server or Vercel by default.

## 8. Testing and Quality Assurance

- **Unit tests**: Jest + React Testing Library for components and utility functions.
- **Integration tests**: Test pages and API interactions using Testing Library’s `render` with mock server responses.
- **End-to-end (E2E)**: Cypress or Playwright simulating real-user flows (login, create project, submit material request).
- **Storybook**: Document and visually test UI components in isolation.
- **Linting & Formatting**: ESLint (with TypeScript rules) and Prettier enforce a consistent code style.
- **Type-checking**: Run `tsc --noEmit` in CI to catch type errors before deployment.

## 9. Conclusion and Overall Frontend Summary

We’ve built a frontend that’s:
- **Modular & Scalable**: Clear folder structure, component-based, feature grouping.
- **Performant**: Leveraging Next.js Server Components, code splitting, and optimized assets.
- **Maintainable**: TypeScript across the stack, shared design tokens (colors, typography), and utility-first styling.
- **User-centric**: Strong focus on usability, accessibility, and responsive design.

This setup ensures that as you add Project Management, Finance, Logistics, Document Management, and AI Assistant modules, the foundation remains consistent, easy to navigate, and efficient for both developers and end users.