# Feature Plan: Image-First Homepage & Visual Product Discovery

## 1. Feature Goal
Transform `/` from a text-dominated freelance landing page into an **editorial visual showcase** that demonstrates what the B2B procurement platform does through photography and interactive previews.

---

## 2. Baseline vs. Target Behavior
* **Current v1 (`frontend/features/home/components/*`):**
  * `HeroSection.tsx`: 2 hardcoded freelancer name pills (`Nafis A.`, `Sadia R.`).
  * `CategoryGrid.tsx`: Text cards with `#NextJS` hashtag pills.
  * `FeaturedJobs.tsx`: Wide text cards for job descriptions.
  * `EscrowExplainer.tsx`: Dark green block with 4 text boxes.
* **Target v2:**
  * **Editorial Mosaic Hero:** Oversized serif headline + unified `Products / Suppliers / RFQs` search on the left; **asymmetric studio product photography mosaic** with floating MOQ & escrow verification tags on the right.
  * **Visual Category Lookbook (`CategoryLookbook.tsx`):** `16:10` / `3:4` full-bleed material & manufacturing photography tiles with subtle bottom gradients and crisp titles.
  * **Curated Product Grid (`CuratedCatalogGrid.tsx`):** Live `4:5` studio cards triggering the Quick-Inspect drawer and RFQ Basket.
  * **Interactive Procurement Simulator (`InteractiveProcurementFlow.tsx`):** Clicking Steps 1–4 (`Source Product -> Compare Matrix -> Escrow PO -> GRN Inspection`) swaps a live interactive UI preview card on the right—replacing prose walls with visual clarity.

---

## 3. Acceptance Criteria
* [ ] Homepage loads live featured products from `GET /products` with `next/image` aspect locks.
* [ ] Visitors understand product sourcing, tiered MOQs, and GRN escrow visually without reading multi-sentence paragraphs.
* [ ] Zero hardcoded freelance copy (`Banglance`, `Find talent`, software hashtags) remains on `/`.
