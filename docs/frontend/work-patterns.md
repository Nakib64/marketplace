# Frontend Engineering & Work Pattern Guidelines

## 1. Core Engineering Philosophy

The frontend is built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.
The golden standard for this codebase is **human-readable, modular, and maintainable code** with strict separation of concerns, image-first product storytelling, and European minimalist luxury craft.

### The Golden Rules
1. **Max ~120 Lines Per File**: No component, hook, or utility should become a monolithic blob. If a file grows past ~120 lines, break it down into focused sub-components, custom hooks, or utility helpers.
2. **The "Orchestrator" Page Pattern (Pure Server Components)**:
   - **All `page.tsx` files MUST be pure Server Components (NO `'use client'`)**.
   - Every `page.tsx` must export typed SEO `metadata: Metadata = { title, description }`.
   - It serves as an executive summary / table of contents. Anyone opening a page should understand what it renders in 15 seconds.
   - Page files must **never** contain raw HTTP calls, complex reducers, `useState`, or hundreds of lines of nested JSX.
3. **Interactive State & Motion Belong in Client Component Leaves**:
   - Any interactivity (`useState`, `onClick`, `useForm`, `useMutation`, motion drawers, MOQ tier sliders, gallery zoom, browser APIs) must be encapsulated in a dedicated Client Component leaf (`'use client'`) inside `features/<domain>/components/`.
   - The Server Component page then cleanly renders this client component leaf.
4. **Strict Layer Separation**:
   - **Pure Utilities (`utils/*.ts`)**: Business logic, MOQ bulk pricing math, VAT/fee formulas, currency formatters. Zero React dependencies, 100% unit-testable.
   - **Headless Hooks (`hooks/*.ts`)**: React state, queries, mutations, form controllers, and toast triggers.
   - **Presentational Components (`components/*.tsx`)**: Visual layout, studio image framing, motion wrappers, and event emission. No direct API calls.
   - **API Layer (`api/*.ts`)**: Pure HTTP request functions using the centralized Axios client.
   - **Validation Schemas (`schemas/*.ts`)**: Zod schemas that mirror backend NestJS DTOs.
5. **Never Rewrite Logic**: If a component, image frame, motion primitive, or calculation is used in more than one place, extract it into `components/ui/` or `lib/utils/`.

---

## 2. Directory Structure (Domain-Driven Feature Slices)

> **Migration Note:** Current v1 routes (`/jobs`, `/freelancers`, `/client`, `/freelancer`, `/contracts`) are transitioning to the v2 **B2B Product Procurement** slice structure below (see [`docs/plans/frontend-ux/`](../plans/frontend-ux/README.md) and [`docs/phases/`](../phases/README.md)).

```
frontend/
├── app/                              # Next.js App Router (Routing, Layouts, Route Groups)
│   ├── (auth)/                       # /login, /register, /verify-email, /forgot-password
│   ├── (public)/                     # /, /products, /products/[slug], /rfqs, /suppliers
│   ├── (dashboard)/                  # Organization Buyer & Supplier protected portals
│   │   ├── buyer/                    # /buyer/dashboard, /buyer/rfqs, /buyer/rfqs/new, /buyer/rfqs/[id]/quotes, /buyer/approvals
│   │   ├── supplier/                 # /supplier/dashboard, /supplier/products, /supplier/quotes, /supplier/kyb
│   │   ├── orders/                   # /orders, /orders/[id] (PO Milestones, Shipments, GRN, Invoices)
│   │   ├── messages/                 # /messages (RFQ Clarifications & PO Workrooms)
│   │   ├── wallet/                   # /wallet (Ledger & Bank EFT/RTGS + MFS Payouts)
│   │   └── settings/                 # /settings/organization, /settings/team, /settings/bank-accounts
│   ├── payments/                     # SSLCommerz callback routes (/success, /fail, /cancel)
│   ├── layout.tsx                    # Root layout (Editorial Serif + Sans fonts, Providers, AppShell)
│   └── globals.css                   # Tailwind CSS v4 @theme tokens (Alabaster, Stone, Obsidian Ink)
│
├── components/
│   ├── providers/                    # QueryClientProvider, ToastProvider, MotionConfig (reduced-motion)
│   ├── motion/                       # Shared editorial transitions (FadeReveal, StudioZoomFrame, SlideDrawer)
│   └── ui/                           # Atomic UI (Button, Input, Badge, Modal, SpecTable, ImageFrame)
│
├── features/                         # Business Domain Modules
│   ├── auth/                         # api, hooks, schemas, types, components
│   ├── organizations/                # Company profile, KYB verification, team RBAC, approval thresholds
│   ├── products/                     # B2B Catalog SKUs, studio galleries, MOQ tier calculator, Quick-Inspect
│   ├── rfqs/                         # Multi-line BOQ builder, CSV import, sealed tenders
│   ├── quotes/                       # Itemized vendor bids, side-by-side Quote Comparison Matrix
│   ├── orders/                       # Purchase Orders, Milestone escrow, Shipments, GRN photo inspection
│   ├── chat/                         # Real-time Socket.io clarifications & PO workrooms
│   └── wallet/                       # Ledger, Bank EFT/RTGS & bKash/Nagad payouts
│
├── lib/
│   ├── api/                          # Axios instance + Request/Response Interceptors (Token refresh)
│   ├── queryClient.ts                # TanStack Query client configuration
│   ├── socket/                       # Socket.io connection manager
│   └── utils.ts                      # cn() helper & BDT/tabular formatting functions
│
├── stores/                           # Global Zustand Stores
│   ├── useAuthStore.ts               # Access token, user & active organization session
│   ├── useRfqCartStore.ts            # Persistent multi-product RFQ draft basket
│   └── useUIStore.ts                 # Quick-Inspect drawer, RFQ drawer, sidebar toggles
│
└── types/                            # Shared global DTOs and entity interfaces
```

---

## 3. Media, Smoothness & Performance Standards

1. **Image Pipeline (`next/image`):**
   - Always render product and supplier photography inside explicit aspect-ratio containers (`aspect-[4/5]`, `aspect-square`, `aspect-[16/10]`) with `bg-[#F4F3EF]` studio backdrops to guarantee zero CLS (Cumulative Layout Shift).
   - Provide responsive `sizes` attributes and warm-stone shimmer skeletons during TanStack Query fetches.
2. **Motion Discipline (`motion`):**
   - Centralize timing tokens (`EASE_LUXURY = [0.22, 1, 0.36, 1]`, `DURATION_MICRO = 0.2`, `DURATION_IMAGE = 0.7`) in `components/motion/`.
   - Wrap the app in `<MotionConfig reducedMotion="user">` inside `Providers.tsx`.
   - Animate only GPU-composited properties (`transform`, `opacity`, `clip-path`). Never animate `width`, `height`, or `top/left` layout properties directly.

---

## 4. The 4-Tier State Management Strategy

1. **Client Global State (Zustand)**:
   - Stores user session, active organization context, JWT access token, persistent RFQ draft basket, and Quick-Inspect/RFQ drawer states.
   - Directly accessible outside React (e.g., inside Axios request interceptors).
2. **Server State & Cache (TanStack Query v5)**:
   - Manages catalog queries, quote comparison matrices, PO milestones, mutations, cache invalidation, and optimistic UI updates.
3. **URL State (`useSearchParams` / `nuqs`)**:
   - Stores catalog filters, categories, MOQ ranges, price tiers, verified-only toggles, and pagination. Bookmarkable and reload-safe.
4. **Real-Time WebSocket State (Socket.io + Zustand)**:
   - Active clarification threads, incoming real-time PO workroom messages, typing indicators, and live shipment/escrow status notifications.

---

## 5. API Client & Silent Token Refresh

The backend enforces short-lived Access Tokens and rotating Refresh Tokens.
The frontend handles this seamlessly via Axios response interceptors:
1. When any authenticated API request returns `401 Unauthorized`:
2. The Axios interceptor buffers incoming requests and calls `POST /auth/refresh`.
3. If refresh succeeds:
   - The new access token is saved in `useAuthStore`.
   - All queued requests are replayed with the new token.
4. If refresh fails:
   - `useAuthStore.getState().logout()` is triggered.
   - User is redirected to `/login`.

---

## 6. Coding Standards & Conventions

### Component Construction
- **Server Components (Default)**: All page routes (`page.tsx`) must be Server Components. They handle SEO `metadata`, layout orchestration, and initial data loading.
- **Client Components (`'use client'`)**: Kept strictly at the interactive leaves (sliders, drawers, forms, motion galleries).
- Every component must accept a TypeScript interface for its props.
- Keep components focused on a single responsibility (<120 LOC).
- Use the `cn()` utility (`clsx` + `tailwind-merge`) for conditional Tailwind class merging.

### Form Handling
- All forms must use `react-hook-form` paired with `@hookform/resolvers/zod`.
- Schemas must live in the feature's `schemas/` directory.
- For React 19 compatibility, use `useWatch({ control, name: 'fieldName' })` rather than `watch('fieldName')` to avoid compiler memoization warnings.

### Error Handling & User Feedback
- Use `sonner` for toast notifications.
- Every async mutation hook should provide standard `onSuccess` and `onError` toast handling.
