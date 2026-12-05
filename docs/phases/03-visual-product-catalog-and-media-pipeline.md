# Phase 3: Visual Media Pipeline & Image-First Product Catalog

**Objective:** Transform the marketplace into a **product-based B2B discovery engine** powered by high-resolution multi-angle studio photography, MOQ bulk price tiers, tactile Quick-Inspect drawers, and interactive volume pricing calculators.

---

## 1. What Is Now (Current State)

* **No Product Catalog (`backend/prisma/schema.prisma`)**:
  * Supply-side items exist only as `FreelancerProfile.skills` (`String[]`), `PortfolioItem` (with `PortfolioImage` up to 7 images), and `hourlyRate`.
  * **No `CatalogProduct`, `ProductImage`, `PriceTier`, SKU, MOQ, UoM, or Incoterms exist.**
* **Media Storage (`backend/src/upload/services/upload.service.ts`)**:
  * Supports single-file image writes to local disk (`uploads/portfolio`, `certificates`, `avatars`, `chat`, `media`) up to 10MB.
  * No automatic WebP/AVIF resizing/thumbnails, no `blurDataUrl` generation, no `products` upload folder, and no S3/R2 storage adapter abstraction.
* **Frontend Discovery (`frontend/app/freelancers/`, `frontend/features/talent/`)**:
  * Public browsing shows text-heavy talent cards (`hourlyRate`, `skills`, `bio`). No product catalog route (`/products`), no studio image galleries, and no MOQ tier calculator.

---

## 2. What Will Be After Phase Complete (Target End State)

* **Database Product Catalog (`backend/prisma/schema.prisma`)**:
  * `CatalogProduct`: `id`, `organizationId`, `categoryId`, `subCategoryId`, `slug` (`@unique`), `sku`, `title`, `materialOrSpec`, `shortSummary`, `specifications` (`Json` e.g. `{ gsm: "350", dimensions: "40x30x25cm", certification: "FSC" }`), `unitOfMeasure` (`pcs | kg | ton | carton | meter | roll`), `moq` (`Int`), `sampleAvailable` (`Boolean`), `samplePrice` (`Decimal(12,2)?`), `leadTimeDays` (`Int`), `incoterms` (`EXW | FOB | CIF | DDP`), `isFeatured`, `isActive`.
  * `ProductImage`: `id`, `productId`, `imageUrl`, `thumbnailUrl`, `blurDataUrl`, `altText`, `angleTag` (`STUDIO | DETAIL | PACKAGING | FACTORY`), `order`.
  * `PriceTier`: `id`, `productId`, `minQty`, `maxQty?`, `unitPrice` (`Decimal(12,2)`).
* **Upgraded Media Pipeline (`backend/src/upload/`)**:
  * Storage driver interface (`StorageDriver`: `LocalDiskDriver` for dev, `S3CompatibleDriver` for production CDN).
  * Optional image optimization pipeline (`sharp` or async BullMQ thumbnailer) creating crisp `800w` studio thumbnails, `1600w` zoom-loupe masters, and inline base64 `blurDataUrl` for zero-jitter image loading.
  * Batch upload endpoint `POST /upload/product-images` (up to 8 images per SKU) + `POST /upload/spec-sheet` (PDF/CAD datasheet).
* **Backend `CatalogModule` (`backend/src/catalog/`)**:
  * `GET /products`: Search & filter by keyword/SKU, `category`, `subCategory`, `maxMoq`, `minPrice`/`maxPrice`, `sampleAvailable`, `verifiedOnly`, `incoterms`, and sorting (`featured | price_asc | price_desc | newest`).
  * `GET /products/:slug`: Full product detail, price tiers, multi-angle images, verified supplier organization summary, and compliance certs.
  * `POST /supplier/products`, `PATCH /supplier/products/:id`, `DELETE /supplier/products/:id`: Supplier SKU studio CRUD with price-tier validation (non-overlapping `minQty`/`maxQty` brackets).
* **Image-First Frontend Catalog (`frontend/features/products/`, `frontend/app/products/`)**:
  * `/products`: Clean European grid (`4:5` studio cards, hover zoom, max 4 metadata points per card, tactile filter drawer, and Quick-Inspect slide-over).
  * `/products/[slug]`: Sticky editorial photo gallery with crossfade + hover zoom-loupe, clean technical specification matrix, **interactive MOQ Quantity Scrubber** showing real-time bulk tier savings + escrow deposit preview, and 1-click **"Add to RFQ Basket"** or **"Order Sample / Direct PO"**.
  * `/supplier/products` & `/supplier/products/new`: Clean drag-and-drop studio photo uploader, dynamic Price Tier builder, and JSON spec-sheet editor.
  * Wire live `CatalogModule` results directly into Phase 1's homepage `CuratedCatalogGrid.tsx`.

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Extend Prisma Schema (`backend/prisma/schema.prisma`)**
   * Add `ProductAngleTag` enum and models `CatalogProduct`, `ProductImage`, `PriceTier`.
   * Add compound indexes: `@@index([isActive, categoryId, createdAt])`, `@@index([organizationId, isActive])`, `@@index([moq])`.
   * Run `npx prisma migrate dev --name add_product_catalog`.
2. **Upgrade `UploadModule` (`backend/src/upload/`)**
   * Add `products` and `specs` folders to `UploadFolder`.
   * Introduce `StorageProvider` interface (`upload-storage.interface.ts`) + `ImageOptimizerSubService` (generating WebP thumbnails + tiny `blurDataUrl` via `sharp`) while keeping `<120 LOC` per file.
   * Update `frontend/next.config.ts` to allow `/uploads/**` and CDN hosts cleanly via `next/image`.
3. **Implement `CatalogModule` (`backend/src/catalog/`)**
   * Follow the Facade + Sub-Service pattern:
     * `catalog.controller.ts` (public `/products`, `/products/:slug`)
     * `supplier-catalog.controller.ts` (org-guarded `/supplier/products/*`)
     * `catalog-query-sub.service.ts` (faceted search, `select`/`include` anti-N+1 optimization, price-tier min price projection)
     * `catalog-mutation-sub.service.ts` (SKU creation, price-tier validation, multi-angle image ordering)
     * `tier-pricing.util.ts` (pure helper calculating effective unit price & total for any quantity)
4. **Build `features/products/` & Routes (`frontend/`)**
   * Create `features/products/api/productsApi.ts`, `schemas/productSchema.ts`, `utils/tierPricing.ts` (mirroring backend `tier-pricing.util.ts`), and headless hooks.
   * Build `<120 LOC` presentational & motion components:
     * `ProductStudioCard.tsx` (`aspect-[4/5]`, hover zoom, Quick-Inspect trigger)
     * `ProductQuickInspectDrawer.tsx` (slide-over specs + immediate MOQ check + Add to RFQ Basket)
     * `ProductGalleryZoom.tsx` (sticky gallery + hover loupe + angle thumbnails)
     * `MoqTierScrubber.tsx` (interactive quantity slider + live tier price & savings animation)
     * `SupplierProductStudioForm.tsx` (multi-angle drag/drop + tier builder)
   * Wire pure Server Component pages at `frontend/app/products/page.tsx`, `frontend/app/products/[slug]/page.tsx`, and `frontend/app/supplier/products/page.tsx`.
5. **Connect Homepage Live Feed**
   * Update `CuratedCatalogGrid.tsx` and `HeroSection.tsx` mosaic on `/` to hydrate from `GET /products?featured=true&limit=8` via TanStack Query / Server Component prefetch.
6. **Add Tests (`backend/src/catalog/catalog.service.spec.ts`)**
   * Test tier bracket non-overlap validation, MOQ boundary pricing math, and KYB/org ownership enforcement on SKU edits.

---

## 4. Verification & Exit Criteria

* [x] Suppliers can upload multi-angle studio photos and publish SKUs with tiered MOQ pricing *(code complete via `POST /upload/product-images`, `POST /supplier/products`, `/supplier/products/new`)*.
* [x] `/products` renders clean `4:5` studio cards with faceted filters (`ProductsCatalogView`, `ProductStudioCard`).
* [x] `/products/[slug]` interactive MOQ scrubber dynamically calculates unit tier discounts and sample ordering (`MoqTierScrubber`, `ProductGalleryZoom`).
* [x] Homepage `/` connects live featured catalog imagery from `GET /products?featured=true` with graceful fallback (`CuratedCatalogGrid`).
* [x] `npm test` (backend: `37` files, `224` tests) and `npm run build` (backend & frontend) succeed with `0` errors.
* [ ] Run `npm run prisma:deploy`, apply `enable-rls.sql`, and execute `npm run prisma:seed-catalog` on target PostgreSQL database before QA/promotion.
