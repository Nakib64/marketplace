# Phase 1: European Minimalist Luxury Design System & Visual Homepage Overhaul

**Objective:** Eliminate the current text-heavy, Upwork-green (`#14a800`) look and feel. Establish the **Warm Alabaster + Obsidian Ink European Minimalist Luxury** design system, install smooth tactile motion primitives, and transform the public landing experience into an image-led visual showcase.

---

## 1. What Is Now (Current State)

* **Theme & CSS (`frontend/app/globals.css`)**:
  * Tailwind v4 `@theme` is bound to Upwork green tokens (`--color-primary: #14a800`, `--color-secondary: #13544e`, `--color-surface-container: #f2f7f2`) and `.upwork-card` utility classes.
* **Typography (`frontend/app/layout.tsx`)**:
  * Loads only `Montserrat` (`--font-montserrat`) + Google Material Symbols; root metadata and JSON-LD describe `"Banglance | Hire Talent & Find Freelance Work in Bangladesh"`.
* **Dependencies (`frontend/package.json`)**:
  * Uses `next@16.3.4`, `react@19.2.8`, `tailwindcss@^4`, `lucide-react`, `@tanstack/react-query`, `zustand`, `sonner`. **No `motion` (Framer Motion) or smooth-scroll library installed yet.**
* **Image Config (`frontend/next.config.ts`)**:
  * Only permits `lh3.googleusercontent.com` and `images.unsplash.com`; local backend `/uploads/*` and CDN product image hosts are not configured.
* **Text-Heavy Homepage (`frontend/features/home/components/*`, `frontend/components/layout/Navbar.tsx`)**:
  * `Navbar.tsx`: Displays `"banglance"` green wordmark, `"Find Work / Find Talent"`, and software category links (`Development & IT`, `AI Services`).
  * `HeroSection.tsx`: Editorial text left + green-bordered card right containing 2 hardcoded freelancer text pills (`"Nafis A."`, `"Sadia R."`) + generic `"Trusted by"` string list.
  * `CategoryGrid.tsx`: 6 text-heavy cards with Lucide icons, job counts, hourly rates, and `#NextJS` hashtag pills.
  * `FeaturedJobs.tsx`: Wide horizontal text cards fetching `/jobs` with `Apply Now` buttons.
  * `EscrowExplainer.tsx`: Dark `#13544e` section with 3 text pillars + 4 text step boxes (`STEP 01`–`STEP 04`).
  * `Testimonials.tsx`, `PlatformMetrics.tsx`, `BottomCTA.tsx`: Freelance copy and Upwork-green buttons.

---

## 2. What Will Be After Phase Complete (Target End State)

* **European Minimalist Luxury Token System (`frontend/app/globals.css`)**:
  * Warm Alabaster canvas (`#FAF9F6`), Studio Paper (`#F4F3EF`), Structural Stone (`#EAE7E0`), Hairline borders (`rgba(20, 20, 19, 0.08)`), Obsidian Ink (`#141413`) primary buttons, Alpine Forest (`#1B3B32`) verification/escrow states, Burnished Bronze (`#8B6B43`) tier accents. Zero `#14a800` or `.upwork-card` classes remain.
* **Editorial Serif + Precision Grotesque Font System (`frontend/app/layout.tsx`)**:
  * `Cormorant_Garamond` (or `Instrument_Serif`) mapped to `--font-display` for headlines + `Plus_Jakarta_Sans` (or `Inter`) mapped to `--font-sans` with `tabular-nums` utility classes for financial/MOQ alignment.
* **Motion & Tactile Smoothness Layer (`frontend/components/motion/*`)**:
  * `motion` installed and configured inside `Providers.tsx` with `<MotionConfig reducedMotion="user">`.
  * Reusable primitives under 120 LOC: `FadeReveal.tsx`, `StudioImageFrame.tsx` (hover `scale-[1.035]` with `[0.22, 1, 0.36, 1]` easing), `SlidingTabs.tsx` (`layoutId` hairline underline), `SlideOverDrawer.tsx` (backdrop-blurred drawer).
* **Image-First Public Homepage (`/`)**:
  * **`Navbar.tsx`**: Clean monochrome minimal header (`Products`, `Suppliers`, `Open RFQs`, `How Escrow Works`), search bar (`Search SKUs, materials, or RFQs`), persistent RFQ Basket trigger, and B2B category rail.
  * **`HeroSection.tsx`**: Oversized editorial serif headline + unified Search/SKU/RFQ bar on the left; **asymmetric studio product photography mosaic** with subtle live MOQ & KYB badges on the right.
  * **`CategoryLookbook.tsx`** (replaces `CategoryGrid.tsx`): `16:10` / `3:4` full-bleed photography tiles of B2B verticals with crisp white bottom typography and zero hashtag clouds.
  * **`CuratedCatalogGrid.tsx`** (replaces `FeaturedJobs.tsx` on `/`): `4:5` studio product cards showing **photo, title + spec subtitle, `৳ Price · MOQ`, and Verified badge**, triggering a smooth right-hand **Quick-Inspect Drawer** with interactive MOQ calculator preview.
  * **`InteractiveProcurementFlow.tsx`** (replaces `EscrowExplainer.tsx`): Split visual walkthrough—clicking Steps 1–4 (`Select SKU` → `Compare Quotes` → `Escrow PO` → `GRN Inspection`) smoothly transitions an interactive visual UI card on the right.
  * **`SupplierSpotlight.tsx` & `ProcurementMetrics.tsx`**: Verified factory/showroom imagery + restrained tabular KPI bar + clean dual B2B CTA (`Source Products` / `Become a Verified Supplier`).

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Install Motion & Smooth Scroll Packages (`frontend/`)**
   * Run `npm install motion` (and optionally `lenis` if inertia scrolling is desired on marketing pages; keep `overflow-x: clip` compatible).
2. **Configure Next Image Pipeline (`frontend/next.config.ts`)**
   * Add `formats: ['image/avif', 'image/webp']` and `remotePatterns` covering your backend `/uploads/**` host (`localhost:4000` / `localhost:5000` + production API/CDN domain).
3. **Replace Theme & Typography (`frontend/app/globals.css`, `frontend/app/layout.tsx`)**
   * Replace `@theme` variables in `globals.css` with Warm Alabaster, Studio Paper, Stone, Obsidian Ink, Alpine Forest, and Burnished Bronze tokens. Remove `.upwork-card` and green scrollbar styles.
   * Load `Cormorant_Garamond` + `Plus_Jakarta_Sans` in `layout.tsx`, bind `--font-display` and `--font-sans`, and update `metadata` & JSON-LD schema for B2B Procurement.
4. **Build Shared Motion & UI Primitives (`frontend/components/motion/` & `frontend/components/ui/`)**
   * Wrap `Providers.tsx` with `<MotionConfig reducedMotion="user">`.
   * Create modular `<120 LOC` components: `StudioImageFrame.tsx`, `SlideOverDrawer.tsx`, `SlidingTabs.tsx`, `MoqPricePreview.tsx`, and update `Button.tsx`, `Badge.tsx`, `Card.tsx`, `Input.tsx` to Obsidian/Stone styling.
5. **Rebuild Navigation & Footer (`frontend/components/layout/Navbar.tsx`, `MobileNav.tsx`, `Footer.tsx`)**
   * Replace Upwork branding and freelance links with B2B procurement navigation, clean hairline border (`border-[rgba(20,20,19,0.08)]`), and RFQ basket counter badge.
6. **Rebuild Homepage Feature Slices (`frontend/features/home/components/`)**
   * Refactor each component (`HeroSection.tsx`, `CategoryLookbook.tsx`, `CuratedCatalogGrid.tsx`, `InteractiveProcurementFlow.tsx`, `SupplierSpotlight.tsx`, `ProcurementMetrics.tsx`, `BottomCTA.tsx`) keeping `frontend/app/page.tsx` a pure Server Component orchestrator.
   * Wire temporary typed seed/preview catalog fixtures where backend Phase 3 catalog endpoints aren't live yet, structured to match the Phase 3 API response contract cleanly.
7. **Update Default CMS Payload (`backend/src/cms/services/cms.service.ts`)**
   * Update `DEFAULT_METRICS`, `DEFAULT_TESTIMONIALS`, `DEFAULT_BRANDS`, and hero/CTA fallbacks to B2B procurement copy (plus support `heroGalleryImages` / `lookbookItems` JSON in Phase 3/6).

---

## 4. Verification & Exit Criteria

* [x] Zero occurrences of `#14a800`, `#13544e`, or `upwork-card` styling and zero `"Banglance"` branding on `/`, `globals.css`, `layout.tsx`, `components/ui/`, `components/motion/`, or public `Navbar`/`MobileNav`/`Footer` *(inner auth/dashboard pages, `/freelancers` route naming, and backend CMS defaults are scheduled for later phases; `HeroSection.tsx` filters legacy CMS fallback strings)*.
* [x] Root homepage `frontend/app/page.tsx` remains a pure Server Component (`NO 'use client'`) with typed `metadata`.
* [x] All modified/created UI components, layout chrome, and motion primitives stay under `~120 LOC` (verified `<= 116` LOC; static showcase fixtures live in `features/home/data/b2bShowcaseData.ts`).
* [x] Homepage passes `npx tsc --noEmit` and `npm run build` inside `frontend/` (`27/27` static pages generated cleanly on `development`).
* [ ] Live browser visual & responsive motion QA via `npm run dev`, plus updating `backend/src/cms/services/cms.service.ts` defaults (Step 7).

> **Execution Record:** Detailed file-by-file updates for this phase on `development` are logged in [CHANGELOG.md](../../CHANGELOG.md).
