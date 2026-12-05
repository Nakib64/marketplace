# Changelog

All notable workspace, architecture, security, and UI updates are recorded in this file so contributors can track completed work across branches.

---

## [Unreleased]

---

## [0.6.1] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Live Admin B2B Policy Engine (`PlatformSetting` & `/settings/billing`)
- Extended [`PlatformSetting`](backend/prisma/schema/04-contracts-and-finance.prisma) with live-editable B2B commission tiers, SSLCommerz threshold, PO milestone splits (`milestoneAdvancePercent`, `milestoneDispatchPercent`, `milestoneGrnPercent`), `highValuePayoutThreshold`, `requireKybBeforePayout`, `disputeWindowDays`, and Trust Escrow Bank coordinates via migration [`20261205234500_add_b2b_platform_policy_fields`](backend/prisma/migrations/20261205234500_add_b2b_platform_policy_fields/migration.sql).
- Added [`B2bPolicySubService`](backend/src/contracts/services/b2b-policy-sub.service.ts), [`UpdateB2bPolicyDto`](backend/src/contracts/dto/b2b-policy.dto.ts) (`GET / PATCH /admin/settings/b2b-policy`), and wired live DB reads across `OrderFormationSubService`, `OrdersService.getEscrowBankCoordinates()`, `AdminGovernanceService`, `AuditChainSubService`, and `OrgWalletSubService`.
- Built live Admin UI controls ([`B2bPolicyForm.tsx`](admin/components/settings/B2bPolicyForm.tsx), [`B2bPolicyBracketsCard.tsx`](admin/components/settings/B2bPolicyBracketsCard.tsx)) on `/settings/billing`.

---

## [0.6.0] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Phase 0 Lock, Supplier Subscriptions (`v2`), S3 Storage & 4-Eyes Enterprise Governance

#### Added
- **Phase 0 Brand, Taxonomy & Escrow Bank Alignment (`backend/`, `frontend/`, `admin/`)**:
  - Updated [`MailService`](backend/src/mail/mail.service.ts), auth route metadata in [`frontend/app/(auth)/`](frontend/app/(auth)/login/page.tsx), and Admin metadata titles from `Banglance` to **`MERIDIAN`**.
  - Extended [`seed-catalog.ts`](backend/prisma/seed-catalog.ts) & [`seed-b2b-defaults.ts`](backend/prisma/seed-b2b-defaults.ts) to seed all 6 launch verticals, `PlatformSetting` tiered commissions, `HomepageCms` B2B copy, and 3 subscription tiers.
  - Added `GET /orders/escrow-bank` in [`OrdersController`](backend/src/orders/controllers/orders.controller.ts) and escrow trust remittance coordinates in [`BankTransferProofForm.tsx`](frontend/features/orders/components/BankTransferProofForm.tsx), plus aligned `EscrowDepositProof` (`transactionRef`, `transferDate`, `slipUrl`) & `KybDocument` (`docType`, `title`) field mappings in `admin/`.
- **Supplier Subscriptions & Quotas ([`SubscriptionsModule`](backend/src/subscriptions/subscriptions.module.ts))**:
  - Added [`12-subscriptions-and-governance.prisma`](backend/prisma/schema/12-subscriptions-and-governance.prisma) (`SubscriptionPlan`, `OrganizationSubscription`), SQL migration [`20261205231500_add_subscriptions_and_governance`](backend/prisma/migrations/20261205231500_add_subscriptions_and_governance/migration.sql), and RLS policies in [`enable-rls.sql`](backend/prisma/sql/enable-rls.sql).
  - Enforced server-side SKU limits (`CatalogMutationSubService`), monthly RFQ bid caps (`QuotesSubmissionSubService`), and supplier `commissionDiscountBps` discounts on `PurchaseOrder` creation (`OrderFormationSubService`), plus UI panels at `/settings/subscriptions` (`admin/`) and `/settings/organization` (`frontend/`).
- **S3 Storage Adapter, Cryptographic Audit Chaining & 4-Eyes Governance**:
  - Added zero-dependency AWS SigV4 [`S3StorageProvider`](backend/src/upload/services/s3-storage.provider.ts) wired via `UPLOAD_STORAGE_DRIVER=s3|local` in [`UploadModule`](backend/src/upload/upload.module.ts).
  - Added SHA-256 hash chaining (`prevHash`, `entryHash`) in [`AuditLoggerService`](backend/src/admin/audit/services/audit-logger.service.ts) and [`AdminGovernanceModule`](backend/src/admin/governance/admin-governance.module.ts) (`AdminActionRequest` 4-eyes enforcement on high-value withdrawals `> HIGH_VALUE_PAYOUT_THRESHOLD`, audit-chain integrity check, collusion & SLA radar) with UI at `/settings/governance`.
- **Verification & Security Fixes**:
  - Applied non-breaking `npm audit fix` (`0` vulnerabilities in `admin/`; `follow-redirects`, `source-map-js`, and `sharp` patched in `frontend/`).
  - Verified `backend/` (`47` Vitest files, `252` tests, `tsc --noEmit`, `nest build`), `admin/` (`eslint`, `tsc --noEmit`, `50`-route Next standalone & `VERCEL=1` builds), `frontend/` (`eslint`, `tsc --noEmit`, `39`-route Next standalone & `VERCEL=1` builds), live Docker Compose stack (`:3000`, `:3001`, `:5000`), and full E2E API dry run (`PO-2026-72469`, `0` ledger variance).

---

## [0.5.1] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Security Upgrade: Next.js `16.5.0` (`admin/` & `frontend/`)
- Upgraded `next` and `eslint-config-next` from `16.4.2` (`admin/`) and `16.3.4` (`frontend/`) to **`16.5.0`**, patching published Next.js `16.x` security advisories.
- Configured `experimental.agentUpgrade = 'security'` in [`admin/next.config.ts`](admin/next.config.ts) and [`frontend/next.config.ts`](frontend/next.config.ts) while preserving `output: process.env.VERCEL ? undefined : 'standalone'`.

---

## [0.5.0] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Phase 6: Admin KYB, Bank Reconciliation, B2B Telemetry & Launch Hardening

#### Added
- **Admin KYB Compliance & Catalog Moderation Modules (`backend/src/admin/`)**:
  - Added [`AdminKybModule`](backend/src/admin/kyb/admin-kyb.module.ts) (`GET /admin/kyb/queue`, `PATCH /admin/kyb/organizations/:orgId/verify`, `PATCH /admin/kyb/documents/:docId/verify`, `PATCH /admin/kyb/bank-accounts/:bankId/verify`) with full `AuditLoggerService` trails.
  - Added [`AdminCatalogModule`](backend/src/admin/catalog/admin-catalog.module.ts) (`GET /admin/catalog/products`, `PATCH /admin/catalog/products/:id/toggle`, `GET /admin/catalog/rfqs`, `PATCH /admin/catalog/rfqs/:id/flag`).
  - Added [`AdminB2bReconciliationService`](backend/src/admin/analytics/services/admin-b2b-reconciliation.service.ts) (`GET /admin/analytics/b2b-summary`) computing B2B GMV, active PO escrow custody, org wallet liabilities, verified bank inflows, and zero-variance checks.
  - Added [`AdminPoDisputesSubService`](backend/src/admin/disputes/services/admin-po-disputes-sub.service.ts) and controller routes (`GET /admin/disputes/orders`, `GET /admin/disputes/orders/:poId`, `POST /admin/disputes/orders/:poId/resolve`) on [`AdminDisputesController`](backend/src/admin/disputes/controllers/admin-disputes.controller.ts).
  - Extended [`WalletService.getAdminWithdrawals`](backend/src/wallet/services/wallet.service.ts) to include corporate `organization` and `bankAccount` metadata alongside `CmsService` B2B default homepage copy.
- **Admin Command Center B2B Views (`admin/`)**:
  - Added typed B2B admin API client ([`adminB2bApi.ts`](admin/lib/api/adminB2bApi.ts), [`adminB2bTypes.ts`](admin/lib/api/adminB2bTypes.ts)) and updated [`AdminSidebar.tsx`](admin/components/layout/AdminSidebar.tsx) & [`PayoutQueueTable.tsx`](admin/components/payouts/PayoutQueueTable.tsx) for `BANK_EFT` / `RTGS` / `CORPORATE_CHEQUE` bank disbursements.
  - Built modular `<120 LOC` views for `/users/kyb` (authenticated KYB document blob preview & bank verification), `/orders/deposit-proofs` (BEFTN/RTGS slip verification), `/catalog` (SKU moderation), `/rfqs` (tender & quote flag moderation), `/disputes` (`OrderDisputesSection` + `OrderDisputeDossierPanel`), and `/analytics/cash-flow` (`B2bReconciliationPanel`).
- **Verification**:
  - Backend: `prisma validate`, `tsc --noEmit`, `44` Vitest files (`243` tests), `nest build` passing cleanly.
  - Admin & Frontend: ESLint clean on all Phase 6 modules, `tsc --noEmit` passing (`admin/` & `frontend/`), `admin` Next builds (`48` routes in standalone & `VERCEL=1` modes) passing cleanly, and Docker Compose 5-container stack verified live on `:3000`, `:3001`, and `:5000`.

---

## [0.4.0] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Phase 5: Purchase Orders, Milestone Escrow, Shipments, GRN & Bank Rails

#### Added
- **Prisma PO, Milestone, Deposit Proof, Shipment, GRN, Invoice & Scorecard Schema (`backend/prisma/`)**:
  - Added [`11-purchase-orders-grn-and-rails.prisma`](backend/prisma/schema/11-purchase-orders-grn-and-rails.prisma) (`OrderPaymentMethod`, `OrderStatus`, `MilestoneTrigger`, `MilestoneStatus`, `DepositProofStatus`, `GrnDecision`, `PurchaseOrder`, `PoLineItem`, `PoMilestone`, `EscrowDepositProof`, `Shipment`, `GoodsReceiptNote`, `Invoice`).
  - Extended [`04-contracts-and-finance.prisma`](backend/prisma/schema/04-contracts-and-finance.prisma) (`BANK_EFT`, `RTGS`, `CORPORATE_CHEQUE`, `organizationId`, `bankAccountId`, `commissionTiers`, `sslcommerzMaxLimit`) and [`05-reviews.prisma`](backend/prisma/schema/05-reviews.prisma) (4-axis supplier scorecards on `PurchaseOrder`).
  - Added RLS policies in [`enable-rls.sql`](backend/prisma/sql/enable-rls.sql) and SQL migration [`20261205213000_add_purchase_orders_grn_and_bank_rails/migration.sql`](backend/prisma/migrations/20261205213000_add_purchase_orders_grn_and_bank_rails/migration.sql).
- **Backend `OrdersModule`, Org Wallet Rails & Vendor Scorecards (`backend/src/`)**:
  - Built [`OrdersModule`](backend/src/orders/orders.module.ts) (`POST /orders/from-quote`, `POST /orders/direct`, `POST /orders/:id/approve`, `POST /orders/:id/pay/sslcommerz`, `POST /orders/:id/deposit-proof`, `POST /orders/:id/production`, `POST /orders/:id/shipments`, `POST /orders/:id/grn`, `GET /orders/:id/po-pdf`, `GET /orders/:id/invoice-pdf`, plus admin deposit-proof reconciliation).
  - Extended [`WalletModule`](backend/src/wallet/wallet.module.ts) (`GET /wallet/organization`, `POST /wallet/organization/withdraw` enforcing verified `BankAccount` & atomic `gte` deductions) and [`ReviewsModule`](backend/src/reviews/reviews.module.ts) (`POST /reviews/order`, `GET /reviews/organization/:orgId`).
- **Frontend Order Fulfillment, Approvals, Scorecards & Corporate Wallet (`frontend/`)**:
  - Built modular `<120 LOC` components under `frontend/features/orders/` and pure Server Component routes at `/orders`, `/orders/[id]`, `/orders/[id]/review`, `/buyer/approvals`, and upgraded `/wallet` (`CorporateWalletView`), plus 1-click `"Issue PO"` wiring on `QuoteComparisonMatrixView`.

---

## [0.3.0] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Localhost & Infrastructure Hardening
- Configured `migrations: { path: './prisma/migrations' }` in [`prisma.config.ts`](backend/prisma.config.ts) so Prisma 7 discovers and deploys `init_baseline`, `add_product_catalog`, and `add_rfqs_and_itemized_quotes` migrations cleanly.
- Added `REDIS_TLS: "false"` and `REDIS_PASSWORD: ""` overrides to the `backend` service in [`compose.yaml`](compose.yaml) so containerized Redis connections stay healthy alongside host `.env` files.
- Added [`seed-rfqs.ts`](backend/prisma/seed-rfqs.ts) (`npm run prisma:seed-rfqs`) to populate sample multi-line BOQ tenders alongside [`seed-catalog.ts`](backend/prisma/seed-catalog.ts).

### Phase 4: Multi-Line BOQ RFQs, Sealed Bidding & Quote Comparison Matrix

#### Added
- **Prisma RFQ, Quote & Clarification Schema, RLS & Migration (`backend/prisma/`)**:
  - Added [`10-rfqs-and-quotes.prisma`](backend/prisma/schema/10-rfqs-and-quotes.prisma) (`RfqVisibility`, `RfqStatus`, `QuoteStatus`, `Rfq`, `RfqLineItem`, `Quote`, `QuoteLineItem`, `RfqClarification`) with back-relations in `01`, `02`, `08`, and `09`.
  - Added RLS policies in [`enable-rls.sql`](backend/prisma/sql/enable-rls.sql) and SQL migration [`20261205190000_add_rfqs_and_itemized_quotes/migration.sql`](backend/prisma/migrations/20261205190000_add_rfqs_and_itemized_quotes/migration.sql).
- **Backend `RfqsModule`, `QuotesModule` & Moderation Queue (`backend/src/`)**:
  - Built [`RfqsModule`](backend/src/rfqs/rfqs.module.ts) (`GET /rfqs`, `GET /rfqs/:slugOrId`, `POST /rfqs/:id/clarifications`, `GET/POST /buyer/rfqs`, `POST /buyer/rfqs/parse-csv`, `PATCH /buyer/rfqs/:id/status`).
  - Built [`QuotesModule`](backend/src/quotes/quotes.module.ts) (`POST /quotes`, `GET /quotes/mine`, `GET /quotes/rfq/:rfqId/my`, `GET /quotes/:id/proforma-pdf`, `GET /buyer/rfqs/:rfqId/compare`, `POST .../request-revision`, `PATCH .../status`) with server-side Decimal pricing math, Sealed-Bid Redaction prior to `bidDeadline`, and pure Node PDF 1.4 Proforma Invoice generation.
  - Added [`QuoteModerationProcessor`](backend/src/queues/processors/quote-moderation.processor.ts) scanning quote notes via `AntiCircumventionService` and flagging exact-total anomalies (`QUOTES_QUEUE`).
- **Frontend RFQ Basket, BOQ Builder & Comparison Matrix (`frontend/`)**:
  - Added persisted [`useRfqCartStore.ts`](frontend/stores/useRfqCartStore.ts), global `RfqBasketDrawer`, `RfqBasketButton` in `Navbar.tsx`, and `"Add to RFQ"` buttons across product cards and MOQ drawers.
  - Added modular `<120 LOC` slice in `frontend/features/rfqs/` and Server Component pages `/rfqs`, `/rfqs/[slug]`, `/buyer/rfqs`, `/buyer/rfqs/new`, and `/buyer/rfqs/[id]/quotes`.

### Phase 3: Visual Media Pipeline & Image-First Product Catalog

#### Added
- **Prisma Catalog Schema, RLS, Migration & Seed (`backend/prisma/`)**:
  - Added [`09-product-catalog.prisma`](backend/prisma/schema/09-product-catalog.prisma) (`ProductAngleTag`, `Incoterms`, `CatalogProduct`, `ProductImage`, `PriceTier`) and back-relations in [`02-taxonomy.prisma`](backend/prisma/schema/02-taxonomy.prisma) and [`08-organizations-and-kyb.prisma`](backend/prisma/schema/08-organizations-and-kyb.prisma).
  - Added PostgreSQL RLS policies for public read & org-scoped writes in [`enable-rls.sql`](backend/prisma/sql/enable-rls.sql), SQL migration [`20261205133000_add_product_catalog/migration.sql`](backend/prisma/migrations/20261205133000_add_product_catalog/migration.sql), and idempotent seed script [`seed-catalog.ts`](backend/prisma/seed-catalog.ts) (`npm run prisma:seed-catalog`).
- **Media Storage Abstraction & Multi-Angle Upload (`backend/src/upload/`)**:
  - Added `StorageProvider` (`upload-storage.interface.ts`), `LocalStorageProvider`, and `ImagePipelineSubService` (generating lightweight SVG blur placeholders + multi-file validation).
  - Added `'products'` and `'specs'` upload folders, batch studio image endpoint `POST /upload/product-images` (up to 8 images), and `POST /upload/spec-sheet` (PDF/image `<= 15MB`) in [`upload.controller.ts`](backend/src/upload/controllers/upload.controller.ts).
- **Catalog API (`backend/src/catalog/`)**:
  - Added `CatalogController` (`GET /products`, `GET /products/:slug`), `SupplierCatalogController` (`GET/POST/PATCH/DELETE /supplier/products`, org-guarded via `OrgMemberGuard` & `@OrgRoles('ORG_OWNER', 'SALES_MANAGER')`), faceted query utils, and non-overlapping `PriceTier` math (`tier-pricing.util.ts`).
  - Verified with Vitest (`37` files, `224` tests passing) and `nest build` (`0` errors).
- **Consumer Frontend Catalog & Supplier SKU Studio (`frontend/`)**:
  - Updated [`next.config.ts`](frontend/next.config.ts) `remotePatterns`, [`AppShell.tsx`](frontend/components/layout/AppShell.tsx), [`navLinks.ts`](frontend/components/layout/navLinks.ts), [`DashboardNavLinks.tsx`](frontend/components/layout/DashboardNavLinks.tsx), [`HeroSection.tsx`](frontend/features/home/components/HeroSection.tsx), [`CategoryLookbook.tsx`](frontend/features/home/components/CategoryLookbook.tsx), [`ProductQuickInspectDrawer.tsx`](frontend/features/home/components/ProductQuickInspectDrawer.tsx), and live-hydrated [`CuratedCatalogGrid.tsx`](frontend/features/home/components/CuratedCatalogGrid.tsx) from `GET /products?featured=true`.
  - Built modular `<120 LOC` slice in `frontend/features/products/` and pure Server Component routes at `/products`, `/products/[slug]`, `/supplier/products`, and `/supplier/products/new` (`0` ESLint errors, `tsc --noEmit` & `next build` clean).

---

## [0.2.1] — 2026-12-05 (Vercel Deployment Hotfix)

### Fixed
- Set `output: process.env.VERCEL ? undefined : 'standalone'` in [`frontend/next.config.ts`](frontend/next.config.ts) and [`admin/next.config.ts`](admin/next.config.ts) so Vercel deployments use native serverless tracing (resolving `ENOENT: .next/next-server.js.nft.json`) while Docker builds keep `standalone` output.

---

## [0.2.0] — 2026-12-05 (Promoted `development` → `staging` → `main`)

### Release Pre-Merge Hardening & Hygiene
- Resolved React 19 `set-state-in-effect` ESLint errors in [`ProductQuickInspectDrawer.tsx`](frontend/features/home/components/ProductQuickInspectDrawer.tsx) and [`OrganizationSettingsView.tsx`](frontend/features/organizations/components/OrganizationSettingsView.tsx) (`0` ESLint errors across all Phase 1–2 files).
- Updated [`backend/.env.example`](backend/.env.example) to match dual-actor JWT secrets, `REDIS_URL`, and `FRONTEND_URL` / `ADMIN_FRONTEND_URL` CORS origins.

### Phase 2: Multi-User Organizations, Team RBAC & KYB Foundation

#### Added
- **Database Schema & RLS (`backend/prisma/`)**:
  - Added [`08-organizations-and-kyb.prisma`](backend/prisma/schema/08-organizations-and-kyb.prisma) (`Organization`, `OrganizationMember`, `KybDocument`, `BankAccount`, and `OrgType` / `OrgRole` / `KybStatus` / `KybDocType` / `KybDocStatus` enums) and linked `User.activeOrganizationId` in [`01-users-and-admin.prisma`](backend/prisma/schema/01-users-and-admin.prisma).
  - Enabled PostgreSQL Row-Level Security policies on `Organization`, `OrganizationMember`, `KybDocument`, and `BankAccount` in [`enable-rls.sql`](backend/prisma/sql/enable-rls.sql).
  - Added idempotent user-to-organization migration script [`backfill-organizations.ts`](backend/prisma/backfill-organizations.ts) (`npm run prisma:backfill-orgs`).
- **Backend Modules (`backend/src/`)**:
  - Added [`OrganizationsModule`](backend/src/organizations/organizations.module.ts) (`OrganizationsController`, `SuppliersController`, `OrgMemberGuard`, `KybVerifiedGuard`, `@OrgRoles()`, `@CurrentOrg()`, `OrgMembershipSubService`, `BankAccountsSubService`, `SuppliersQuerySubService`).
  - Extended [`KybModule`](backend/src/kyb/kyb.module.ts) (`POST /kyb/documents`, `GET /kyb/my-documents`, `GET /kyb/documents/:id/file`, `DELETE /kyb/documents/:id`) and blocked public `/uploads/kyb` static hosting in [`main.ts`](backend/src/main.ts) so KYB documents require org-member or staff-admin auth.
  - Added versioned baseline Prisma SQL migration ([`20261205000000_init_baseline/migration.sql`](backend/prisma/migrations/20261205000000_init_baseline/migration.sql)), `"prisma:deploy": "prisma migrate deploy"`, and non-superuser DB role prep script [`create-app-role.sql`](backend/prisma/sql/create-app-role.sql).
  - Extended [`UploadModule`](backend/src/upload/upload.module.ts) with [`DocumentUploadService`](backend/src/upload/services/document-upload.service.ts) and `POST /upload/document` (`application/pdf` + images up to 15MB with binary magic-byte header validation).
  - Extended auth session & registration payloads (`GET /auth/me`, `POST /auth/login`, `POST /auth/register`, `GET /users/me`) to return & initialize organization memberships cleanly.
  - Added Vitest unit tests covering `OrganizationsModule`, `OrgMemberGuard`/`KybVerifiedGuard`, `KybService`, and `DocumentUploadService` (`35` files, `217` tests passing).
- **Consumer Frontend Portals (`frontend/`)**:
  - Updated [`useAuthStore.ts`](frontend/stores/useAuthStore.ts) (`activeOrgId`, `getActiveMembership()`, `isKybVerified()`, `canApproveOrder()`) and [`apiClient.ts`](frontend/lib/api/apiClient.ts) (`x-organization-id` header forwarding).
  - Added pure Server Component pages & luxury views under [`frontend/features/organizations/`](frontend/features/organizations/types/organization.types.ts): `/settings/organization`, `/settings/team`, `/settings/bank-accounts`, `/suppliers`, and `/suppliers/[slug]`.

### Docker Containerization & Multi-Service Orchestration

#### Added
- Added root [`compose.yaml`](compose.yaml) defining 5 networked services (`postgres`, `redis`, `backend`, `frontend`, `admin`), healthchecks (`pg_isready`, `redis-cli ping`, Node `fetch` on `/health`), build arguments (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`), and persistent volumes (`pgdata`, `redisdata`, `uploads`).
- Added multi-stage `node:24-alpine` builds running as non-root `node`:
  - [`backend/Dockerfile`](backend/Dockerfile) & [`backend/.dockerignore`](backend/.dockerignore) (`postinstall`-safe Prisma generate, compiled `dist/main.js`, `/app/uploads` persistence, port `5000`)
  - [`frontend/Dockerfile`](frontend/Dockerfile) & [`frontend/.dockerignore`](frontend/.dockerignore) (Next.js standalone bundle on port `3000`)
  - [`admin/Dockerfile`](admin/Dockerfile) & [`admin/.dockerignore`](admin/.dockerignore) (Next.js standalone bundle on port `3001`)

#### Changed
- Enabled `output: "standalone"` in [`frontend/next.config.ts`](frontend/next.config.ts) and [`admin/next.config.ts`](admin/next.config.ts).
- Added **Quick Start (Docker Compose)** documentation in [`README.md`](README.md).
- Aligned B2B plans (`docs/plans/`) and phase playbooks (`docs/phases/04`, `06`) with Alibaba/IndiaMART spec additions: [`supplier-subscriptions-and-plans.md`](docs/plans/business-model/supplier-subscriptions-and-plans.md), pre-order **Proforma Invoice (PI)** PDFs, and **Single (`DIRECT_INVITE`) vs. Broadcast (`BROADCAST`) RFQs**.

### Phase 1: European Minimalist Luxury Design System & Visual Homepage Overhaul

#### Added
- **Governance & CI**: Added [`.github/CODEOWNERS`](.github/CODEOWNERS) and [`.github/workflows/ci.yml`](.github/workflows/ci.yml) to enforce branch quality gates.
- **Brand & Showcase Configuration**:
  - Added [`frontend/lib/brand.ts`](frontend/lib/brand.ts) centralizing configurable `BRAND` constants (defaulting to `MERIDIAN`, overridable via `NEXT_PUBLIC_BRAND_NAME`).
  - Added [`frontend/features/home/data/b2bShowcaseData.ts`](frontend/features/home/data/b2bShowcaseData.ts) containing typed B2B SKUs, multi-tier MOQ pricing breaks, lookbook verticals, and 4-stage procurement walkthrough fixtures.
- **Motion Layer (`motion@^15.0.0`)**:
  - Added [`frontend/components/motion/MotionPrimitives.tsx`](frontend/components/motion/MotionPrimitives.tsx) (`EASE_LUXURY`, `FadeReveal`, `StudioImageFrame`).
  - Added [`frontend/components/motion/SlideOverDrawer.tsx`](frontend/components/motion/SlideOverDrawer.tsx) (backdrop-blurred right drawer with `Escape` close & body scroll lock).
- **Image-First Homepage Sections (`frontend/features/home/components/`)**:
  - [`HeroVisualMosaic.tsx`](frontend/features/home/components/HeroVisualMosaic.tsx) — asymmetric product photography grid with tabular MOQ pricing overlays.
  - [`ProcurementMetrics.tsx`](frontend/features/home/components/ProcurementMetrics.tsx) — tabular B2B procurement KPI strip.
  - [`CategoryLookbook.tsx`](frontend/features/home/components/CategoryLookbook.tsx) — 4:5 editorial vertical collection tiles.
  - [`CuratedCatalogGrid.tsx`](frontend/features/home/components/CuratedCatalogGrid.tsx) — category-filtered studio SKU grid.
  - [`ProductQuickInspectDrawer.tsx`](frontend/features/home/components/ProductQuickInspectDrawer.tsx) & [`MoqTierCalculator.tsx`](frontend/features/home/components/MoqTierCalculator.tsx) — live MOQ quantity slider & 30% escrow advance preview.
  - [`InteractiveProcurementFlow.tsx`](frontend/features/home/components/InteractiveProcurementFlow.tsx) — 4-stage interactive tender/escrow/GRN visual preview.
  - [`SupplierSpotlight.tsx`](frontend/features/home/components/SupplierSpotlight.tsx) — KYB-verified manufacturer showcase cards.

#### Changed
- **Design System & Typography**:
  - Updated [`frontend/app/globals.css`](frontend/app/globals.css) from Upwork-green tokens (`#14a800`) to Warm Alabaster (`#FAF9F6`), Studio Paper (`#F4F3EF`), Obsidian Ink (`#141413`), Alpine Forest (`#1B3B32`), and Burnished Bronze (`#8B6B43`), plus `.tabular-figures`, `.hairline-border`, `.studio-backdrop`, and `.transition-luxury`.
  - Updated [`frontend/app/layout.tsx`](frontend/app/layout.tsx) to load `Cormorant_Garamond` + `Plus_Jakarta_Sans` and emit B2B metadata + JSON-LD.
  - Updated [`frontend/next.config.ts`](frontend/next.config.ts) with `avif`/`webp` formats and permitted product photography `remotePatterns`.
  - Wrapped [`frontend/components/providers/Providers.tsx`](frontend/components/providers/Providers.tsx) in `<MotionConfig reducedMotion="user">`.
- **Shared UI & Chrome**:
  - Restyled [`Button.tsx`](frontend/components/ui/Button.tsx), [`Badge.tsx`](frontend/components/ui/Badge.tsx), [`Card.tsx`](frontend/components/ui/Card.tsx), [`Input.tsx`](frontend/components/ui/Input.tsx), [`EmptyState.tsx`](frontend/components/ui/EmptyState.tsx), and [`BrandThemeLogo.tsx`](frontend/components/ui/BrandThemeLogo.tsx).
  - Rewrote [`Navbar.tsx`](frontend/components/layout/Navbar.tsx) (paired with [`navLinks.ts`](frontend/components/layout/navLinks.ts)), [`MobileNav.tsx`](frontend/components/layout/MobileNav.tsx), [`Footer.tsx`](frontend/components/layout/Footer.tsx), and updated [`AppShell.tsx`](frontend/components/layout/AppShell.tsx).
  - Rewrote [`HeroSection.tsx`](frontend/features/home/components/HeroSection.tsx) (including a guard filtering legacy `"Banglance"` / freelance CMS fallbacks), [`BottomCTA.tsx`](frontend/features/home/components/BottomCTA.tsx), and [`frontend/app/page.tsx`](frontend/app/page.tsx) (pure Server Component).

#### Removed
- Deleted legacy homepage components replaced by visual B2B equivalents: `CategoryGrid.tsx`, `FeaturedJobs.tsx`, `EscrowExplainer.tsx`, `PlatformMetrics.tsx`, `Testimonials.tsx`.

#### Verification Notes
- All modified/created UI components, layout chrome, and motion primitives stay within `<= 116` LOC (`<120 LOC` rule).
- Verified `npx tsc --noEmit` (exit code `0`) and `npm run build` (`27/27` static pages generated cleanly) in `frontend/` on `development`.
- Inner secondary routes (`/login`, `/register`, `/jobs`, `/freelancers`, dashboard sidebar internals) and backend `cms.service.ts` defaults remain scheduled for Phases 2–6.

---

## Recent Baseline on `main`

- **`60813a0`** (`docs(plans,readme)`): Reorganized `docs/plans/` into domain-grouped multi-folder feature specs, created `docs/phases/` (`00`–`06`), and updated root/module READMEs into non-overlapping navigation menus.
- **`e040280`** (`feat(security,docs)`): Split Prisma schema into modular `.prisma` schema files under `backend/prisma/schema/`, hardened PostgreSQL RLS/security/concurrency paths, and documented the B2B procurement transformation plan.
