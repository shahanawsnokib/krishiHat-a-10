# Learn the KrishiHaat frontend

This is a Next.js and TypeScript learning project. The frontend is currently a demo: it has no real login service, payment gateway, AI connection or real database connection.

## Start here

1. Open `src/app/page.tsx` to understand the homepage.
2. Open `src/components/site-header.tsx` to see how navigation works.
3. Open `src/app/batches/page.tsx` and `src/components/harvest-catalog.tsx` for search and filters.
4. Open `src/components/harvest-card.tsx` to see a reusable component.
5. Open `src/types/harvest.ts` to see the shape of a harvest.

## How Next.js routes work

Every `page.tsx` creates a page. A `layout.tsx` is shared by pages inside its folder.

| File | Browser URL |
| --- | --- |
| `app/page.tsx` | `/` |
| `app/batches/page.tsx` | `/batches` |
| `app/batches/[id]/page.tsx` | `/batches/rajshahi-mango` |
| `app/login/page.tsx` | `/login` |
| `app/dashboard/buyer/orders/page.tsx` | `/dashboard/buyer/orders` |
| `app/dashboard/operator/batches/new/page.tsx` | `/dashboard/operator/batches/new` |
| `app/dashboard/admin/crops/page.tsx` | `/dashboard/admin/crops` |

The `[id]` folder represents a dynamic value from the URL. Each role has its own layout, so there is no custom catch-all dashboard router to learn.

## How components work

A component is a function that returns UI. Props are values passed into the component. The UI components in `components/ui/` provide reusable buttons, inputs and cards.

```tsx
function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}</h1>;
}
```

Use `useState` when a value changes after an interaction. A component with hooks or events needs `"use client"` at the top.

## Where does the data come from?

- `lib/harvest-data.ts`: initial sample harvest list.
- `lib/demo-data.ts`: additional sample users, crops, batches and orders.
- `types/demo.ts`: TypeScript definitions.
- `lib/demo-store.ts`: a small shared browser-local store; `useDemo()` reads it and `updateDemo()` modifies it.
- `lib/demo-logic.ts`: pure functions for quantities, totals and permitted demo state changes.

You usually do not need to edit the store just to change a page design. Start with the page and its UI component.

## Why the demo login works without a backend

The demo login simply selects a fictional account and saves its ID in browser storage. It helps you view each role's interface. It is **not authentication or security**. Anyone can modify browser-local data, so never use this demo approach for a real account or private information.

Real login will require an authentication service, such as Firebase Authentication. The frontend would receive the signed-in user's authenticated session. A backend must verify the ID token and enforce ownership and roles for protected data and actions.

## How a demo preorder works

1. `DemoOrderEstimate` calculates the user's quantity and estimated price.
2. Saving it creates a local order with the status `Awaiting payment`.
3. The explicit `Simulate payment` button calls `simulatePayment`.
4. That function checks the remaining amount, updates the demo booked kilograms and changes the demo order status.
5. The operator can simulate dispatch and delivery. Cancellation changes paid demo orders to refund pending.

No real payments or refunds happen. All sample data stays in the browser.

## Which file should I edit?

| Task | Start with |
| --- | --- |
| Change colors or spacing | `src/app/globals.css` |
| Update homepage | `src/app/page.tsx` |
| Update a product card | `src/components/harvest-card.tsx` |
| Update buyer order table | `src/components/dashboard/orders.tsx` |
| Update operator batch form | `src/components/dashboard/batch-manager.tsx` |
| Update admin crop/user UI | `src/components/dashboard/admin.tsx` |
| Update dashboard navigation | `src/components/dashboard/dashboard-shell.tsx` |
| Update demo calculations | `src/lib/demo-logic.ts` |

## Test changes

```bash
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

Run one command at a time from the `client` directory. Make a small change, view it in the browser, and understand what happened before continuing.
