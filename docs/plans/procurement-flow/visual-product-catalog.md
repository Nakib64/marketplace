# Feature Plan: Visual Product Catalog (SKUs, Multi-Angle Media & MOQ Tiers)

## 1. Feature Goal
Deliver an **image-first B2B Product Catalog** where suppliers publish photographed SKUs with MOQ bulk pricing tiers and buyers inspect specs, volume breaks, and samples smoothly.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** `FreelancerProfile` holds text skills, hourly rate, and project portfolios.
* **Target v2:** `CatalogProduct` + `ProductImage` (`STUDIO | DETAIL | PACKAGING | FACTORY`) + `PriceTier` (`minQty`, `maxQty`, `unitPrice`).

---

## 3. API & UI Surface
* **Endpoints:**
  * `GET /products` (filter by category, SKU/keyword, `maxMoq`, price range, `sampleAvailable`, `verifiedOnly`, `incoterms`).
  * `GET /products/:slug` (gallery, spec sheet JSON, price tiers, verified supplier summary).
  * `POST / PATCH / DELETE /supplier/products` (KYB-verified supplier SKU CRUD with non-overlapping tier validation).
* **Frontend Routes & Components:**
  * `/products`: `4:5` studio product grid (max 4 data points per card) + `ProductQuickInspectDrawer`.
  * `/products/[slug]`: Sticky gallery + hover zoom-loupe + interactive **`MoqTierScrubber`** updating unit price, savings %, and escrow estimate live.
  * `/supplier/products`: Drag-and-drop multi-angle uploader + tier builder.

---

## 4. Acceptance Criteria
* [ ] Zero multi-sentence descriptions rendered on `/products` browse cards.
* [ ] Price tier validation rejects overlapping `minQty`/`maxQty` ranges (`400 Bad Request`).
* [ ] `MoqTierScrubber` mirrors backend `tier-pricing.util.ts` down to 2 decimals.
