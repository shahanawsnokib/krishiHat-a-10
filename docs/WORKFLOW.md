# KrishiHaat frontend development workflow

## 1. Run locally

From the repository root:

```powershell
cd client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If installation fails with a registry/network error, resolve package access before diagnosing the app. Do not assume dependencies were installed.

## 2. Implementation order

| Phase | Frontend deliverable | Status |
| --- | --- | --- |
| 01 | Next.js, TypeScript, Tailwind and shadcn/ui scaffold | Implemented |
| 02 | Responsive navigation, homepage and public catalog | Implemented |
| 03 | Batch details, quantity validation and price estimate | Implemented |
| 04 | Login, registration and role-aware navigation | Browser-local demo; Firebase pending |
| 05 | Dashboard layout, account state and protected UI routes | Browser-local demonstration |
| 06 | Buyer: orders, payment history and order tracking | Browser-local demonstration |
| 07 | Operator: verification state, batch forms and batch management | Browser-local demonstration |
| 08 | Admin: crop CRUD, users, verification and monitoring | Browser-local demonstration |
| 09 | Payment and refund states | Simulated; SSLCommerz pending |
| 10 | Gemini assistant interface and operator description helper | Local rules/templates; Gemini pending |
| 11 | Dashboard charts and analytics presentation | Derived from sample records |
| 12 | Accessibility, responsive checks, production build and deployment | Verify after changes |

The dashboard and assistant UI phases are now implemented as browser-local demonstrations. Real authentication, payment processing, backend data and AI integration remain pending. Use `npm test` to check demo lifecycle rules; run the normal verification commands after changes. Build new features incrementally and replace mock behavior only when the actual service is available.

## 3. Feature development routine

1. Confirm the target user, task and acceptance criteria.
2. Inspect the current route, shared components and domain types.
3. Identify the minimal changes and plan responsive states.
4. Compose the page using reusable shadcn/ui primitives.
5. Add required form validation, local state and typed interfaces.
6. Integrate real data only when the API contract or authentication service is available. Clearly label preview data in the meantime.
7. Add loading, empty, error, disabled and success states where appropriate.
8. Validate and test the affected route before proceeding.

## 4. Primary user workflows

### Buyer

```text
Homepage → Browse/search/filter harvests → Batch details
 → Select kg and review estimate → Log in or register
 → Review delivery details → Payment handoff
 → Verified result → Order tracking and payment history
```

Show sold-out batches without an active booking action. Reject invalid quantities locally, and handle stock or price changes returned by the service.

### Operator

```text
Register as farmer group → Verification pending UI
 → Verified operator dashboard → Create harvest batch
 → Manage batch and view buyer list
 → Dispatch → Delivered
```

If a batch fails, the UI must explain the impact of cancellation. Use confirmed service data to display cancelled orders and refund-pending payments; never imply a refund is complete before confirmation.

### Admin

```text
Log in → Admin dashboard → Manage crops/users
 → Review operator verification → Monitor batches and transactions
 → View analytics
```

Use confirmation dialogs for consequential management actions. Handle unauthorized, loading and error states.

## 5. Frontend state and component decisions

- Server Components: default layout, route-level content and server-renderable data.
- Client Components: events, filters, live quantity estimates, interactive forms, charts and client-only authentication state.
- URL search parameters: shareable search/filter state when useful.
- Local state: ephemeral visual changes and input values.
- TanStack Query (planned): remote state, mutations, caching and invalidation.
- React Hook Form and Zod (planned): complex forms, schema-driven validation and useful field errors.

Avoid adding a global state library prematurely.

## 6. Verification before completion

Run these commands from `client/` once dependencies are installed:

```powershell
npm run typecheck
npm run lint
npm run build
```

Test the relevant workflow in the browser:

- Main navigation works on desktop and mobile.
- Search, category/district filters, sorting and empty results behave correctly.
- Valid batch links load details; unknown batch IDs show a not-found state.
- Price estimate respects minimum and maximum available kilograms.
- Sold-out and invalid-quantity states block ordering.
- Forms provide readable, accessible error messages.
- Role-specific navigation and verification states are accurate when connected.
- UI remains usable around 375px, 768px and 1440px widths.

Record actual results and disclose anything untested or blocked. Do not claim that real login, payment, booking or analytics works while those services are unavailable.

## 7. Git practice

When Git is initialized, use small commits with descriptive messages, for example:

```text
feat: add harvest catalog filters
fix: validate preorder quantity bounds
docs: update frontend development workflow
```

Inspect diffs before committing. Never commit secrets, `.env` files, `node_modules` or `.next` output. Do not overwrite unrelated work.
