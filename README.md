# KrishiHaat

KrishiHaat is a farm-to-home marketplace for Bangladesh. Buyers pre-order produce in kilograms from verified farmer groups. Operators publish harvests and manage fulfilment. Administrators oversee catalog quality, operator verification, transactions, and platform activity.

- [Live website](https://krishihaat-client-sigma.vercel.app/)
- [Live API health](https://krishihaat-server-flame.vercel.app/api/health)
- [Backend repository](https://github.com/shahanawsnokib/a-10-server)

## Try the assignment

| Role | Demo email | Private password setting |
| --- | --- | --- |
| Administrator | `admin-demo@krishihaat.example` | `DEMO_ADMIN_PASSWORD` |
| Verified operator | `operator-demo@krishihaat.example` | `DEMO_USER_PASSWORD` |
| Buyer | `buyer-demo@krishihaat.example` | `DEMO_USER_PASSWORD` |

The project owner can find the values in the local server environment and share them through the private submission form. Public registration supports buyers and farmer groups. Set up your own local accounts with the [server seed commands](https://github.com/shahanawsnokib/a-10-server#seed-data-and-administrator-setup).

1. **Buyer.** Search for Mango in the harvest catalog. Open a batch, review the kilograms and price, then place a sandbox pre-order. Check the resulting order and payment history or ask the Gemini Harvest Assistant about available produce.
2. **Operator.** Open **My harvest batches**. Create a batch from an active crop, manage its status, or open its buyer list. A new operator needs administrator verification before making changes.
3. **Administrator.** Open the platform overview, manage crops, verify operators, and inspect batches and transactions. Dashboard totals are computed by the API from MongoDB records.

SSLCommerz is configured for sandbox payments in BDT. Follow the [SSLCommerz sandbox instructions](https://developer.sslcommerz.com/docs) and use test card and delivery details.

## Run locally

Use Node.js 20.19 or later and npm. Start the [Express server](https://github.com/shahanawsnokib/a-10-server#run-locally) on port 5000 before opening the frontend. From a checkout of this repository:

~~~powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
~~~

Keep `NEXT_PUBLIC_API_URL=http://localhost:5000/api` for the default local server. Open [localhost:3000](http://localhost:3000). If you change the client origin, update `CLIENT_URL` on the server so its CORS policy and Better Auth trusted origins match.

| Client setting | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API prefix, including `/api`. Next.js rewrites browser requests to this URL. |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_ADDRESS` | Optional public footer details. |
| `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_X_URL` | Optional public social profiles. |

`NEXT_PUBLIC_*` settings are visible to the browser. Store MongoDB, Better Auth, Google OAuth, Gemini, Resend and SSLCommerz credentials in the server environment.

## Application routes

| Area | Routes |
| --- | --- |
| Storefront | `/`, `/batches`, `/batches/[id]`, `/about` |
| Authentication | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| Buyer | `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments`, `/ai-assistant` |
| Operator | `/dashboard/operator`, `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]` |
| Administrator | `/dashboard/admin`, `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/transactions` |
| Shared and payment return | `/dashboard/profile`, `/payment/success`, `/payment/fail`, `/payment/cancel` |

## Technology and checks

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui-style components, Radix Slot, Lucide, Motion, and Sonner.
- **Backend:** Express, Better Auth, MongoDB, Mongoose, and the MongoDB driver for transactions. Gemini serves the buyer assistant. Resend delivers password reset links.
- **Hosting:** Separate Vercel projects for the client and server. For client deployment, set the API URL to `https://krishihaat-server-flame.vercel.app/api` and rebuild.

~~~powershell
npm test
npm run lint
npm run typecheck
npm run build
~~~

The verification record includes Google sign-in in Chrome, live API access for all three roles, dashboard totals reconciled with MongoDB, and a completed SSLCommerz sandbox payment. Payment failure/cancellation callbacks and competing payments were tested with isolated fixtures. Live reset-email delivery to a recipient has yet to be confirmed. Footer details and crop images are illustrative where sample data is used.

- [Frontend structure](docs/PROJECT_STRUCTURE.md)
- [Frontend code map by feature](docs/CODE_MAP.md)
- [Development and release workflow](docs/WORKFLOW.md)
- [Better Auth and password recovery](docs/BETTER_AUTH_SETUP.md)
- [Beginner’s guide](docs/BEGINNER_GUIDE.md)
- [System architecture](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/ARCHITECTURE.md)
