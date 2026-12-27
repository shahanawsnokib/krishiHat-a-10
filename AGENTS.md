# KrishiHaat frontend — agent instructions

These instructions apply to the Next.js frontend inside `client/`. Read this file before making frontend changes.

## Project context

KrishiHaat is an original farm-to-home harvest pre-order platform for Bangladesh. Buyers book an upcoming harvest in kilograms from verified farmer groups. Operators create and manage batches, and administrators manage crops, users and platform activity.

The reference demo is a functional guide only. Do not copy its layout, branding, components, artwork or exact content. Maintain KrishiHaat's own design.

## Technology

- Next.js App Router, with TypeScript in strict mode.
- Tailwind CSS v4 and shadcn/ui component conventions.
- Lucide React icons.
- Firebase Authentication, TanStack Query, React Hook Form, Zod and Recharts are planned, not installed or connected in the initial scaffold.
- Prefer established dependencies. Do not install a new package unless justified by the task.

## Development rules

1. Inspect existing files before writing new code. Extend reusable components rather than duplicating them.
2. Use Server Components by default. Add `"use client"` only for hooks, browser APIs, event handlers or interactive state.
3. Keep route components focused on layout and composition. Move reusable UI to `src/components/`, domain types to `src/types/`, and shared helpers to `src/lib/`.
4. Use typed props, explicit domain types and accessible semantic HTML. Avoid `any`, unsafe casts and duplicated business logic.
5. Use `@/` imports for project modules. Name files in kebab-case and React components in PascalCase.
6. Prefer existing shadcn/ui primitives and the design tokens in `globals.css`. Add reusable variants instead of repeating styles.
7. Design mobile-first; verify task flows at mobile, tablet and desktop widths. Provide clear keyboard focus, labels, sensible alt text and reduced-motion-friendly behavior.
8. Include appropriate loading, empty, error and success states. Use actual application data where available, not invented values. Clearly label mock data and preview-only features.
9. Keep the frontend isolated from privileged operations. Do not expose secrets, Gemini keys or payment credentials, or use client-side roles as proof of authorization.
10. Do not edit unrelated modules, replace the entire project, reset user changes or remove files without a specific reason.
11. Keep the source beginner-friendly: use explicit file-based routes, descriptive names, clear JSX formatting, short functions and comments for unfamiliar logic. Avoid clever abstractions and unnecessary dependencies.

## Role-specific UI

- Buyer: public catalog, batch details, pre-order, order tracking, payment history and AI assistant.
- Operator: verification status, own batches, creation and management, buyer lists and analytics.
- Admin: crop management, user and operator verification, overview of batches, transactions and analytics.

Show restricted features based on the authenticated user's role and verification state. Frontend guards are for user experience; real access control must be enforced by the service.

## Harvest and payment behavior

- Display BDT prices and kilograms consistently.
- Display the harvest date, minimum quantity, delivery charge and available quantity.
- Derive sold-out presentation from remaining inventory. Do not treat sold out as a delivery status.
- Treat estimates as provisional. Do not present a booking as confirmed or reduce authoritative stock until the service confirms validated payment.
- Keep order, batch and payment statuses distinct. Never simulate a successful real payment in the UI.

## Workflow

1. Read the task and inspect relevant files.
2. Identify affected routes, shared components, data and types.
3. Implement a small, original, accessible solution that matches the requirements.
4. Run `npm run typecheck`, `npm run lint` and `npm run build` when dependencies are installed.
5. Test affected interactions and responsive layout in the browser.
6. Report what changed, what was verified and any remaining limitations.

Do not claim a successful build, authentication flow, payment or API integration if it was not tested.

## Supporting documentation

- [Project structure](docs/PROJECT_STRUCTURE.md)
- [Development workflow](docs/WORKFLOW.md)
- [Local setup and current status](README.md)
- [Beginner's guide](docs/BEGINNER_GUIDE.md)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
