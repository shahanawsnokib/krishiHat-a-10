# KrishiHaat frontend code map

Use this guide to find the route, component, and data request behind a screen. For setup and demo accounts, see the [client README](../README.md). For API implementation, use the [server code map](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/CODE_MAP.md).

## Start here

| File or folder | What you’ll find |
| --- | --- |
| [`src/app/`](../src/app) | Next.js route files. A folder defines a URL segment, `page.tsx` renders the screen, and `layout.tsx` wraps related routes. |
| [`src/app/layout.tsx`](../src/app/layout.tsx) and [`app-shell.tsx`](../src/components/app-shell.tsx) | Global layout, toast rendering, and public navigation placement. |
| [`src/components/ui/`](../src/components/ui) and [`globals.css`](../src/app/globals.css) | Shared buttons, cards, inputs, color and spacing tokens, and responsive table styles. |
| [`next.config.ts`](../next.config.ts) | Browser API rewrites and assignment route aliases. For example, `/dashboard/user/orders` renders the page in `src/app/dashboard/buyer/orders/`. |
| [`auth-client.ts`](../src/lib/auth-client.ts) | Better Auth client and bearer-token requests to protected endpoints. |
| [`dashboard-api.ts`](../src/lib/dashboard-api.ts) | Data loading, mutations, and reloads for dashboards. |

## Find a feature

| Feature | Route or entry file | Code to edit |
| --- | --- | --- |
| Header, footer, and mobile navigation | [App shell](../src/components/app-shell.tsx) | [Site header](../src/components/site-header.tsx), [site footer](../src/components/site-footer.tsx), [profile avatar](../src/components/profile-avatar.tsx) |
| Homepage and featured harvests | [Home page](../src/app/page.tsx) | [Featured harvests](../src/components/featured-harvests.tsx), [crop categories](../src/components/crop-categories.tsx), [Motion wrapper](../src/components/reveal.tsx) |
| Catalog search, filters, sorting, and pagination | [Harvest catalog](../src/app/batches/page.tsx) | [Catalog data requests](../src/lib/server-batches.ts), [harvest card](../src/components/harvest-card.tsx) |
| Batch details and pre-order form | [Batch detail route](../src/app/batches/%5Bid%5D/page.tsx) | [Batch details](../src/components/batch-details.tsx), [sandbox checkout](../src/components/sandbox-checkout.tsx) |
| Payment success, failure, or cancellation | [Payment return route](../src/app/payment/%5Bresult%5D/page.tsx) | [Payment result and return links](../src/components/payment-result.tsx) |
| Login, registration, and Google sign-in | [Login](../src/app/login/page.tsx), [registration](../src/app/register/page.tsx) | [Account form](../src/components/account-auth.tsx), [auth client](../src/lib/auth-client.ts), [sign-in notices](../src/components/auth-notice.tsx) |
| Forgot or reset password | [Forgot password](../src/app/forgot-password/page.tsx), [reset password](../src/app/reset-password/page.tsx) | [Password recovery forms](../src/components/password-recovery.tsx), [Better Auth setup](BETTER_AUTH_SETUP.md) |
| Dashboard shell, roles, and navigation | [Dashboard layout](../src/app/dashboard/layout.tsx) | [Dashboard shell and mobile drawer](../src/components/dashboard/dashboard-shell.tsx), [role guard](../src/components/dashboard/role-guard.tsx). Each role folder also has a layout. |
| Buyer, operator, and admin summary cards | [Buyer](../src/app/dashboard/buyer/page.tsx), [operator](../src/app/dashboard/operator/page.tsx), [admin](../src/app/dashboard/admin/page.tsx) | [Overview](../src/components/dashboard/overview.tsx), [stat and chart primitives](../src/components/dashboard/dashboard-ui.tsx) |
| Buyer orders and payment history | [Buyer orders](../src/app/dashboard/buyer/orders/page.tsx), [buyer payments](../src/app/dashboard/buyer/payments/page.tsx) | [Live order and payment tables](../src/components/dashboard/live-orders.tsx) |
| Operator batch list, editor, and buyer list | [Operator batches](../src/app/dashboard/operator/batches) | [Batch manager](../src/components/dashboard/batch-manager.tsx), [operator batch page](../src/components/dashboard/operator-batch-page.tsx) |
| Admin crop and user management | [Manage crops](../src/app/dashboard/admin/crops/page.tsx), [manage users](../src/app/dashboard/admin/users/page.tsx) | [Admin management forms and tables](../src/components/dashboard/admin-management.tsx) |
| Admin batch and transaction reports | [All batches](../src/app/dashboard/admin/batches/page.tsx), [transactions](../src/app/dashboard/admin/transactions/page.tsx) | [Batch manager](../src/components/dashboard/batch-manager.tsx), [payment table](../src/components/dashboard/live-orders.tsx) |
| Edit profile and photo | [Profile route](../src/app/dashboard/profile/page.tsx) | [Profile editor](../src/components/dashboard/admin.tsx), [profile avatar](../src/components/profile-avatar.tsx) |
| Gemini Harvest Assistant | [Assistant page](../src/app/ai-assistant/page.tsx) | [Assistant form and response](../src/components/crop-assistant.tsx), [protected request helper](../src/lib/auth-client.ts) |
| Loading, 404, and responsive dashboard tables | [Loading route](../src/app/loading.tsx), [404 route](../src/app/not-found.tsx) | [Table cells and panels](../src/components/dashboard/dashboard-ui.tsx), [responsive CSS](../src/app/globals.css) |

## Follow checkout through the frontend

1. The [catalog page](../src/app/batches/page.tsx) reads filters from the URL and calls [`readBatchPage`](../src/lib/server-batches.ts) on the server. The API returns a page of matching batches.
2. The buyer opens a [batch detail page](../src/app/batches/%5Bid%5D/page.tsx). [`SandboxCheckout`](../src/components/sandbox-checkout.tsx) checks the signed-in role, shows a quantity estimate, and calls the protected order and checkout endpoints.
3. [`requestProtectedApi`](../src/lib/auth-client.ts) gets a short-lived Better Auth JWT and attaches it to the request. Express checks permissions, calculates the price, and returns the hosted sandbox URL.
4. On return, [`PaymentResult`](../src/components/payment-result.tsx) fetches the protected order and displays the server’s payment status. Follow the [server checkout guide](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/CODE_MAP.md#follow-a-pre-order-through-the-code) for validation and stock updates.

## Where to start debugging

| Symptom | Check first |
| --- | --- |
| Wrong role or signed-in state | [`useDemo` in `demo-store.ts`](../src/lib/demo-store.ts) maps the Better Auth session to the UI role. The name is historical. Then check the [dashboard guard](../src/components/dashboard/role-guard.tsx). |
| Dashboard data or mutation fails | Check the endpoint in the component, then [dashboard API helpers](../src/lib/dashboard-api.ts) and the [server code map](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/CODE_MAP.md). |
| Catalog page ignores a filter | Compare the URL parameter names in the [catalog page](../src/app/batches/page.tsx) with the request made by [server-batches](../src/lib/server-batches.ts). |
| Layout overflows on a phone | Inspect the specific screen first. Shared table breakpoints and card labels live in [globals.css](../src/app/globals.css) and [dashboard-ui.tsx](../src/components/dashboard/dashboard-ui.tsx). |
| An old component shows sample orders or prices | Live dashboards use [live-orders.tsx](../src/components/dashboard/live-orders.tsx) and protected API calls. The [legacy demo estimate](../src/components/demo-order-estimate.tsx) uses browser-local sample data. |

After editing a feature, run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`. Check the affected route in the browser at a narrow and a wide viewport. See the [development workflow](WORKFLOW.md) for release checks.
