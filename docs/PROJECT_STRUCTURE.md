# Frontend structure

To find the files behind a particular screen, start with the [frontend code map](CODE_MAP.md).

| Path | Responsibility |
| --- | --- |
| `src/app/` | Public pages, auth and recovery routes, dashboard route groups, payment returns, and shared layouts. |
| `src/components/` | Storefront, navigation, forms, checkout, payment results, assistant, and password recovery. |
| `src/components/dashboard/` | Role layouts, stats, account management, batch forms, orders, payments, and table primitives. |
| `src/components/ui/` | Shared shadcn/ui-style primitives. |
| `src/lib/auth-client.ts` | Better Auth client and JWT transport for protected API calls. |
| `src/lib/dashboard-api.ts` | Dashboard loading, errors and mutation requests. |
| `src/lib/server-batches.ts` | Server-side requests for the public catalog and batch detail. |
| `src/lib/demo-*.ts` | Legacy sample fixtures and compatibility helpers. Live dashboards use the application API. |
| `next.config.ts` | Same-origin API proxy and public aliases for buyer/operator dashboard routes. |
| `tests/` | Client-side quantity, estimate and sample lifecycle checks. |

The route files compose UI. Interactive forms and session-aware components use Client Components. The API remains responsible for persistence, authorization and financial decisions. Read the [system architecture](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/ARCHITECTURE.md) for data ownership and payment state transitions.
