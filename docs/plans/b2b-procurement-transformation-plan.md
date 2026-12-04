# B2B Product Procurement Marketplace — Master Transformation Plan

This plan defines the end-to-end transformation of the platform from a **text-heavy freelance marketplace (v1)** into an **image-first, product-based B2B Procurement Marketplace (v2)** engineered to **clean, minimal European luxury web standards**.

---

## 1. Strategic Shift: From Freelance Services to Product-Based B2B Procurement

| Dimension | Legacy v1 (Freelance) | Target v2 (B2B Product Procurement) |
|---|---|---|
| **Core Supply Unit** | Individual freelancer skills & hourly rates | **Verified Supplier Organizations** & **Catalog Products (SKUs, MOQ, Bulk Price Tiers)** |
| **Core Demand Unit** | Single-budget freelance `Job` post | **Direct Product Orders (Sample / Tiered Bulk)** & **Structured Multi-Line RFQs (BOQs)** |
| **Account Model** | 1:1 `User` -> `ClientProfile` / `FreelancerProfile` | **Multi-User `Organization`** (`BUYER` / `SUPPLIER` / `BOTH`) with internal RBAC & spending limits |
| **Compliance & Trust** | Email verification + star reviews | **KYB Verification** (Trade License, TIN, BIN/VAT, ISO/BSTI certifications, Bank Solvency) |
| **Bidding & Ordering** | Single `bidAmount` + cover letter | **Itemized Quotes** (unit price, MOQ, VAT, lead time, validity) + **Quote Comparison Matrix** |
| **Fulfillment & Release** | Single `submit-work` -> `approve-work` | **Purchase Orders (PO)**, Milestone Escrow, Shipment Challans, **Goods Receipt Note (GRN)** inspection |
| **Payment & Payout Rails** | SSLCommerz + `BKASH` / `NAGAD` | SSLCommerz + **Offline Bank Transfer / RTGS Escrow Proofs** + **`BANK_EFT` / `RTGS` / MFS** payouts |
| **Visual Language** | Upwork green (`#14a800`) + text-heavy cards | **Image-first European Minimalist Luxury** (Warm Alabaster, Stone, Obsidian Ink, editorial serif + grotesque sans, tactile `motion`) |

---

## 2. Visual & Tactile Overhaul ("Show, Don't Tell")

The v1 frontend (`frontend/features/home/components/*`) relies on text-heavy green boxes, long copy blocks, and virtually no product imagery. V2 replaces this with an **editorial European industrial showcase**:

### Architectural & Visual System (see [`design-patterns.md`](../frontend/design-patterns.md))
* **Color System:** Warm Alabaster canvas (`#FAF9F6`), Studio Paper product frames (`#F4F3EF`), Structural Stone (`#EAE7E0`), Obsidian Ink (`#141413`) primary actions, Alpine Forest (`#1B3B32`) escrow/KYB trust indicators, and Burnished Bronze (`#8B6B43`) tier accents. Zero `#14a800` Upwork greens.
* **Typography:** Editorial Serif (`Cormorant Garamond` / `Instrument Serif`) display headlines paired with clean geometric sans (`Plus Jakarta Sans` / `Inter`) with strict `tabular-nums` on every price, MOQ, VAT, and PO total.
* **Image-First Cards:** Every browse card leads with studio photography (`4:5` or `1:1`) and displays **at most 4 scannable points**: photo, title/material, `৳ Unit Price · MOQ`, and KYB verified supplier badge. Zero descriptive paragraphs on browse grids.
* **Tactile Smoothness (`motion` + Inertia):**
  * Calibrated luxury easing `[0.22, 1, 0.36, 1]` across image hover zooms (`scale-[1.035]`), shared-layout tab underlines (`layoutId`), and slide-over Quick-Inspect / RFQ Cart drawers.
  * **Interactive MOQ Tier Scrubber:** Adjusting order quantity smoothly updates unit price breaks, bulk savings %, and escrow deposit preview in real time.
  * **Interactive Visual Walkthrough on `/`:** Replaces static escrow text boxes with a clickable 4-stage visual simulator (`Browse Product` -> `Bulk Quote Matrix` -> `Lock PO Escrow` -> `Inspect GRN Photos`).

### Homepage & Discovery Blueprint
1. **Editorial Split Hero:** Minimal serif headline + unified Search (`Products` / `Suppliers` / `Open RFQs`) on the left; **asymmetric curated product photography mosaic** with floating MOQ & escrow verification tags on the right.
2. **Visual Category Lookbooks:** Full-bleed photography tiles for B2B verticals (Packaging & Corrugated, Apparel & Textiles, Industrial Hardware, Corporate IT & Electronics, Raw Materials, Office & Hospitality) with hover scale transitions.
3. **Curated Product Showcase:** Live `4:5` studio catalog grid with instant **Quick-Inspect Drawer** and **Add to RFQ Basket** actions.
4. **Interactive Procurement Simulator:** Visual step-by-step demonstration replacing prose-heavy "Why Banglance" blocks.
5. **Verified Supplier Spotlight & Buyer Proof:** Factory/showroom photography cards highlighting KYB status, on-time delivery rate, and completed BDT PO volume.

---

## 3. Target Database Evolution (`backend/prisma/schema.prisma`)

```mermaid
erDiagram
    User ||--o{ OrganizationMember : belongs_to
    Organization ||--o{ OrganizationMember : employs
    Organization ||--o{ KybDocument : submits
    Organization ||--o{ BankAccount : owns
    Organization ||--o{ CatalogProduct : lists
    Organization ||--o{ Rfq : publishes
    Organization ||--o{ Quote : submits

    CatalogProduct ||--o{ ProductImage : displays
    CatalogProduct ||--o{ PriceTier : defines

    Rfq ||--o{ RfqLineItem : contains
    Rfq ||--o{ Quote : receives
    Quote ||--o{ QuoteLineItem : prices
    Quote ||--o| PurchaseOrder : converts_to

    PurchaseOrder ||--o{ PoMilestone : splits_into
    PurchaseOrder ||--o{ Shipment : dispatches
    PurchaseOrder ||--o{ GoodsReceiptNote : inspects
    PurchaseOrder ||--o{ Invoice : bills
    PurchaseOrder ||--o{ EscrowDepositProof : verifies
```

### Core Schema Additions & Refactors
1. **Organizations & KYB:**
   * `Organization`: `id`, `slug`, `type` (`BUYER | SUPPLIER | BOTH`), `legalName`, `tradeName`, `tradeLicenseNo`, `tinNumber`, `binVatNumber`, `kybStatus` (`UNVERIFIED | PENDING_REVIEW | VERIFIED | REJECTED`), `factoryAddress`, `annualCapacity`, `logoUrl`, `bannerUrl`, `walletBalance` (`Decimal(12,2)`), `rating`, `onTimeDeliveryRate`.
   * `OrganizationMember`: `organizationId`, `userId`, `orgRole` (`ORG_OWNER | PROCUREMENT_OFFICER | FINANCE_APPROVER | SALES_MANAGER`), `approvalLimit` (`Decimal(12,2)`).
   * `KybDocument`: `organizationId`, `docType` (`TRADE_LICENSE | TIN | VAT_BIN | BANK_SOLVENCY | ISO_CERT`), `fileUrl`, `expiryDate`, `status`, `reviewedByAdminId`.
2. **Product Catalog (Image-First Supply):**
   * `CatalogProduct`: `id`, `organizationId`, `categoryId`, `subCategoryId`, `slug`, `sku`, `title`, `materialOrSpec`, `shortSummary`, `specifications` (`Json` key-value matrix), `unitOfMeasure`, `moq`, `sampleAvailable`, `samplePrice`, `leadTimeDays`, `incoterms`, `isActive`.
   * `ProductImage`: `productId`, `imageUrl`, `blurDataUrl`, `altText`, `angleTag` (`STUDIO | DETAIL | PACKAGING | FACTORY`), `order`.
   * `PriceTier`: `productId`, `minQty`, `maxQty`, `unitPrice` (`Decimal(12,2)`).
3. **RFQs & Itemized Quotes:**
   * `Rfq`: `buyerOrgId`, `createdByUserId`, `title`, `categoryId`, `deliveryCity`, `deliveryAddress`, `incoterms`, `bidDeadline`, `deliveryDeadline`, `isSealedBid`, `paymentTerms`, `status` (`OPEN | UNDER_REVIEW | AWARDED | CANCELED`).
   * `RfqLineItem`: `rfqId`, `productId?` (optional link to catalog SKU), `itemName`, `specifications`, `quantity`, `unitOfMeasure`, `targetUnitPrice`, `attachmentUrl`.
   * `Quote`: `rfqId`, `supplierOrgId`, `status` (`PENDING | SHORTLISTED | REVISED | ACCEPTED | REJECTED`), `shippingCost`, `vatPercent`, `vatAmount`, `totalAmount`, `leadTimeDays`, `validUntil`, `revisionNumber`.
   * `QuoteLineItem`: `quoteId`, `rfqLineItemId`, `unitPrice`, `moq`, `lineTotal`.
4. **Purchase Orders, Milestones, Shipments & GRN:**
   * `PurchaseOrder` (evolving `Contract`): `poNumber`, `rfqId?`, `quoteId?`, `productId?`, `buyerOrgId`, `supplierOrgId`, `subtotal`, `vatAmount`, `shippingCost`, `platformFee`, `escrowAmount`, `paymentMethod` (`SSLCOMMERZ | BANK_EFT_PROOF`), `status` (`PENDING_INTERNAL_APPROVAL | AWAITING_FUNDING | FUNDED | IN_PRODUCTION | DISPATCHED | PARTIALLY_RECEIVED | COMPLETED | DISPUTED | REFUNDED`).
   * `PoMilestone`: `poId`, `title`, `percentage`, `amount`, `triggerStage` (`UPFRONT_ADVANCE | DISPATCH_CHALLAN | GRN_ACCEPTANCE`), `status`.
   * `Shipment`: `poId`, `carrierName`, `trackingNumber`, `challanUrl`, `dispatchedAt`, `estimatedArrival`.
   * `GoodsReceiptNote`: `poId`, `inspectedByUserId`, `acceptedQty`, `rejectedQty`, `notes`, `inspectionPhotos` (`String[]`), `decision` (`ACCEPTED | PARTIAL | REJECTED`).
   * `Invoice`: `poId`, `invoiceNumber`, `vatBinSnapshot`, `subtotal`, `vatAmount`, `totalAmount`, `pdfUrl`, `issuedAt`.
5. **Corporate Banking & Payouts:**
   * Expand `WithdrawalMethod` (`BANK_EFT`, `RTGS`, `CORPORATE_CHEQUE`, `BKASH`, `NAGAD`) and add `BankAccount` (verified corporate account matching KYB legal name) + `EscrowDepositProof` (bank slip/reference for offline high-value escrow funding).
6. **Vendor Scorecard (`Review` Extension):**
   * Add `qualityRating`, `deliveryRating`, `communicationRating`, `documentationRating` (1–5) alongside double-blind publication.

---

## 4. Media & Image Pipeline Architecture

Because B2B buyers judge product credibility visually:
1. **Enhanced Upload & Storage (`backend/src/upload/`):**
   * Support multi-image batch uploads (`STUDIO`, `DETAIL`, `PACKAGING`, `FACTORY`) + PDF/CAD spec sheets.
   * Generate optimized WebP/AVIF variants + `blurDataUrl` placeholders on upload; abstract storage behind an S3/R2-compatible interface while retaining local dev storage.
2. **Next.js Image Optimization (`frontend/next.config.*`):**
   * Enforce strict aspect containers (`aspect-[4/5]`, `aspect-square`), responsive `sizes`, and zero unoptimized external placeholders on production catalog views.

---

## 5. Backend Modules & API Evolution (`backend/src/`)

All new modules adhere to the existing **Facade + <120 LOC Sub-Service** standard and atomic Prisma `$transaction` guarantees:

1. **`OrganizationsModule` & `KybModule`**: Org creation, team invites, `OrgMemberGuard` / `OrgRoleGuard`, approval spending limit enforcement, and KYB document submission.
2. **`CatalogModule`**: Public product search (filters: category, MOQ ceiling, price tier, KYB-verified only, sample available), supplier SKU CRUD, price-tier calculator, and `GET /products/:slug`.
3. **`RfqsModule` & `QuotesModule`**:
   * Multi-line RFQ creation (and 1-click "Create RFQ from Catalog Basket").
   * Sealed-bid protection (competitor quotes hidden until `bidDeadline`).
   * `GET /rfqs/:id/compare` returning a normalized **Quote Comparison Matrix** (landed unit price, total VAT/freight, lead time, supplier KYB & scorecard).
4. **`OrdersModule` (extending `ContractsModule`)**:
   * Direct Catalog Order + RFQ Award -> `PurchaseOrder` creation.
   * Internal Finance Approval step (`POST /orders/:id/internal-approve`) when order value exceeds `ProcurementOfficer.approvalLimit`.
   * Dual Escrow Funding: **SSLCommerz IPN** (instant) + **Corporate Bank EFT/RTGS Proof** (admin-verified).
   * Milestone fund releases triggered by Dispatch Challan & **Goods Receipt Note (GRN)** inspection (`POST /orders/:id/grn`).
   * Tiered B2B platform commission brackets in `PlatformSetting`.
5. **`WalletModule` & `BankAccountsModule`**: Corporate bank account verification + atomic EFT/RTGS/MFS payout reservations.
6. **Tuned `QueuesModule` (`AntiCircumventionService`)**: Preserve pre-award anti-circumvention scanning on open RFQ quotes/chats while permitting verified corporate details post-PO award, and add duplicate/collusive bid alerting.

---

## 6. Frontend & Admin Command Center Overhaul

### Consumer Web (`frontend/`)
* **Public & Catalog Routes:** `/`, `/products`, `/products/[slug]`, `/suppliers`, `/suppliers/[slug]`, `/rfqs`, `/rfqs/[id]`.
* **Buyer Workspace:** `/buyer/dashboard`, `/buyer/rfqs/new` (BOQ builder + CSV import), `/buyer/rfqs/[id]/quotes` (Comparison Matrix), `/buyer/approvals` (Finance sign-off inbox).
* **Supplier Workspace:** `/supplier/dashboard`, `/supplier/products` (Visual SKU & tier pricing studio), `/supplier/quotes`, `/supplier/kyb`.
* **Shared Order & Finance Workspace:** `/orders/[id]` (PO timeline, milestone escrow status, shipment challans, GRN photo inspection, VAT Invoice download), `/messages`, `/wallet`, `/settings/organization`.

### Admin Command Center (`admin/` & `backend/src/admin/`)
* **KYB Verification Queue (`/users/verification`)**: Inspect Trade License, TIN, VAT/BIN documents and approve/reject corporate onboarding.
* **Bank Escrow Deposit Queue**: Verify corporate EFT/RTGS payment slips and activate PO escrow (`FUNDED`).
* **Corporate Payouts (`/payouts`)**: Process `BANK_EFT`/`RTGS` disbursements alongside `BKASH`/`NAGAD` (paired with Phase 2 Maker-Checker 4-eyes approval for high-value transfers).
* **Catalog & Spec Moderation**: Flag counterfeit/prohibited industrial listings or misleading imagery.
* **B2B Dispute Arbitration (`/disputes/[id]`)**: Extend dossier view with BOQ specs, challans, and GRN inspection photos; execute full refund, full release, or proportional split (`POST /admin/disputes/:id/split`).
* **B2B Taxonomy & CMS (`/categories`, `/cms`)**: Manage B2B product categories, technical attributes, and image-first homepage lookbooks.

---

## 7. Phased Execution Roadmap

Detailed **What Is Now**, **Target End State**, and **Step-by-Step Execution** playbooks live in [`docs/phases/`](../phases/README.md):

| Phase | Playbook | Scope | Exit Criteria |
|---|---|---|---|
| **Phase 0: Product & Brand Lock** | [00-product-brand-and-domain-lock.md](../phases/00-product-brand-and-domain-lock.md) | Finalize brand identity, B2B commission tiers, payment rails, and sample photography set | Signed-off visual tokens & domain copy |
| **Phase 1: Design System & Homepage Visual Overhaul** | [01-design-system-and-visual-overhaul.md](../phases/01-design-system-and-visual-overhaul.md) | Update `globals.css`, fonts, `motion` primitives, image frames, and transform `/` into image-first European luxury | Zero `#14a800` Upwork styling; smooth interactive visual hero & catalog mock/live grid |
| **Phase 2: Database & Org/KYB Foundation** | [02-organizations-and-kyb-foundation.md](../phases/02-organizations-and-kyb-foundation.md) | Prisma migration for `Organization`, `OrganizationMember`, `KybDocument`, `BankAccount` + seed compatibility | `prisma migrate` + Vitest org RBAC & KYB guards passing |
| **Phase 3: Visual Product Catalog & Media Pipeline** | [03-visual-product-catalog-and-media-pipeline.md](../phases/03-visual-product-catalog-and-media-pipeline.md) | `UploadModule` multi-angle pipeline + `CatalogModule` + `/products` & `/products/[slug]` with MOQ scrubber & Quick-Inspect | Suppliers publish photo-rich SKUs; buyers filter & inspect smoothly |
| **Phase 4: Multi-Line RFQ & Quote Comparison Matrix** | [04-multi-line-rfq-and-quote-matrix.md](../phases/04-multi-line-rfq-and-quote-matrix.md) | `RfqsModule`, `QuotesModule`, sealed bids, RFQ basket drawer, and `/buyer/rfqs/[id]/quotes` matrix | End-to-end BOQ RFQ -> itemized vendor quotes -> comparison award |
| **Phase 5: Purchase Orders, Escrow, Shipments & GRN** | [05-purchase-orders-escrow-grn-and-bank-rails.md](../phases/05-purchase-orders-escrow-grn-and-bank-rails.md) | `OrdersModule`, milestone escrow, Bank EFT proof + SSLCommerz, GRN photo inspection, VAT Invoices, Bank payouts | Full E2E order lifecycle from PO funding -> GRN -> EFT payout & scorecard |
| **Phase 6: Admin KYB, Reconciliation & Launch Hardening** | [06-admin-kyb-reconciliation-and-launch.md](../phases/06-admin-kyb-reconciliation-and-launch.md) | Admin KYB queue, bank deposit reconciliation, GRN dispute dossiers, full E2E & `next build` checks | 0 TypeScript errors, passing Vitest suite, verified E2E flow |
