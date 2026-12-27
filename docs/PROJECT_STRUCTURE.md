# KrishiHaat frontend structure

## Current implementation

The frontend lives in `client/`. It now includes the public marketplace, browser-local demo sign-in, role-aware dashboard screens, sample crop and order management, and a rule-based harvest assistant. The backend, Firebase, SSLCommerz and Gemini are not connected.

### Added frontend modules

- `src/app/dashboard/layout.tsx`: dashboard-only layout.
- `src/app/dashboard/buyer/`, `operator/`, `admin/`, and `profile/`: separate file-based routes for each feature, with role-specific layouts.
- `src/app/ai-assistant/page.tsx`: harvest assistant.
- `src/components/dashboard/`: overview, shell, orders, batch management, admin management and reusable UI.
- `src/components/demo-auth.tsx`, `batch-details.tsx`, `demo-order-estimate.tsx`, `featured-harvests.tsx`, `crop-categories.tsx`, `crop-assistant.tsx`, `app-shell.tsx`: storefront and interactive demo views.
- `src/lib/demo-data.ts`, `demo-store.ts`, `demo-logic.ts`: typed sample fixtures, browser-local state, and demo rules.
- `src/types/demo.ts`: demo users, crops, batches, orders and statuses.
- `tests/demo-logic.test.mjs`: lifecycle tests.

The initial directory tree below documents the foundation; the modules above extend it. Dashboard routes use individual page files to make the project easier for beginners to understand.

```text
client/
├── AGENTS.md
├── README.md
├── components.json
├── package.json
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── docs/
│   ├── PROJECT_STRUCTURE.md
│   └── WORKFLOW.md
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── globals.css
    │   ├── page.tsx
    │   ├── not-found.tsx
    │   ├── about/
    │   │   └── page.tsx
    │   ├── batches/
    │   │   ├── page.tsx
    │   │   └── [id]/
    │   │       └── page.tsx
    │   ├── login/
    │   │   └── page.tsx
    │   └── register/
    │       └── page.tsx
    ├── components/
    │   ├── ui/
    │   │   ├── button.tsx
    │   │   ├── card.tsx
    │   │   └── input.tsx
    │   ├── demo-auth.tsx
    │   ├── harvest-card.tsx
    │   ├── harvest-catalog.tsx
    │   ├── demo-order-estimate.tsx
    │   ├── photo.tsx
    │   ├── site-footer.tsx
    │   └── site-header.tsx
    ├── lib/
    │   ├── harvest-data.ts
    │   └── utils.ts
    └── types/
        └── harvest.ts
```

## Target structure

The following is the planned organization as features are implemented. Create folders and files when needed, not as empty placeholders. Move current public pages into a route group only when introducing separate layouts; their public URLs must remain unchanged.

```text
src/
├── app/
│   ├── layout.tsx                 # Global layout and providers
│   ├── globals.css                 # Shared tokens and global styles
│   ├── not-found.tsx
│   ├── (public)/
│   │   ├── layout.tsx             # Public header and footer
│   │   ├── page.tsx
│   │   ├── about/page.tsx
│   │   ├── batches/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── ai-assistant/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── dashboard/
│       ├── layout.tsx             # Authenticated dashboard shell
│       ├── page.tsx               # Redirect to role-specific overview
│       ├── profile/page.tsx
│       ├── buyer/
│       │   ├── page.tsx
│       │   ├── orders/page.tsx
│       │   └── payments/page.tsx
│       ├── operator/
│       │   ├── page.tsx
│       │   ├── batches/page.tsx
│       │   ├── batches/new/page.tsx
│       │   └── batches/[id]/page.tsx
│       └── admin/
│           ├── page.tsx
│           ├── crops/page.tsx
│           ├── users/page.tsx
│           ├── batches/page.tsx
│           └── transactions/page.tsx
├── components/
│   ├── ui/                        # shadcn/ui primitives
│   ├── shared/                    # Reusable status, loading, error UI
│   ├── layout/                    # Header, footer, sidebar
│   └── charts/                    # Shared dashboard visualizations
├── features/
│   ├── auth/
│   ├── harvests/
│   ├── orders/
│   ├── payments/
│   ├── crops/
│   ├── users/
│   └── ai-assistant/
├── hooks/                         # Shared reusable hooks
├── lib/                           # Utilities and client configuration
├── providers/                     # Auth and query providers
├── services/                      # Typed request functions
└── types/                         # Shared domain types
```

## Responsibilities

| Folder | Responsibility |
| --- | --- |
| `app/` | Routes, route layouts, page composition and metadata |
| `components/ui/` | Reusable shadcn-style UI primitives |
| `components/shared/` | Cross-feature UI, including states and status displays |
| `features/` | Feature-specific components, hooks, validation and logic |
| `hooks/` | Reusable UI and application hooks |
| `lib/` | Pure utility functions and shared client configuration |
| `providers/` | Authentication and query contexts |
| `services/` | Typed requests to application services |
| `types/` | Shared TypeScript domain types |
| `public/` | Local public assets and images, when added |

## Data flow and boundaries

```text
Route/layout
  → Feature component
  → Hook or typed request function
  → Application API
  → Query cache / render state
  → Reusable UI component
```

For the initial frontend, sample data is provided by `src/lib/harvest-data.ts`. Later replace source reads with typed API requests and use TanStack Query for relevant client-side remote state. Use component state for local input and visual interactions. Keep secrets and privileged inventory/payment operations out of frontend code.

## Route and role access plan

| Route | Intended access |
| --- | --- |
| `/`, `/batches`, `/batches/[id]`, `/about` | Public |
| `/login`, `/register` | Public |
| `/ai-assistant` | Buyer-facing feature; access policy to be confirmed |
| `/dashboard/profile` | Authenticated user |
| `/dashboard/buyer/*` | Buyer |
| `/dashboard/operator/*` | Operator |
| `/dashboard/admin/*` | Admin |

An unverified operator can view verification status but must not be shown a usable batch-creation action. Services enforce verified status and permissions independently.
