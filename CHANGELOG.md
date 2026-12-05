# Changelog

All notable workspace, architecture, security, and UI updates are recorded in this file so contributors can track completed work across branches.

---

## [Unreleased] — Branch: `development`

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
