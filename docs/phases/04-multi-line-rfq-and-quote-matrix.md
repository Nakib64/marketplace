# Phase 4: Multi-Line BOQ RFQs, Sealed Bidding & Quote Comparison Matrix

**Objective:** Replace single-budget freelance `Job` posts and `Proposal` cover letters with structured **multi-line B2B RFQs (Bills of Quantities)**, a persistent **RFQ Basket**, **sealed vendor bidding**, and a **side-by-side Quote Comparison Matrix**.

---

## 1. What Is Now (Current State)

* **Jobs (`backend/prisma/schema.prisma`, `backend/src/jobs/`)**:
  * `Job` has only `title`, `description`, single `budget` (`Decimal(12,2)`), `skills` (`String[]`), `categoryId`, `subCategoryId`, `status` (`OPEN | IN_PROGRESS | COMPLETED | CANCELED`).
  * `jobs.service.ts` increments `ClientProfile.totalJobPosts`.
* **Proposals (`backend/src/proposals/`)**:
  * `Proposal` has only single `bidAmount` (`Decimal(12,2)`), `coverLetter`, `workHistoryIds`, `portfolioItemIds`, and unique lock `@@unique([jobId, freelancerId])`.
  * `ProposalQueueProcessor` (`backend/src/queues/processors/proposal-queue.processor.ts`) runs `AntiCircumventionService` regex scans on `coverLetter`.
* **Frontend (`frontend/app/jobs/`, `frontend/app/client/jobs/`, `frontend/features/jobs/`, `frontend/features/proposals/`)**:
  * Simple single-job form (`/client/jobs/new`) and linear list of cover letters on `/client/jobs/[id]`.
  * **No line-item BOQ builder, no RFQ basket across catalog items, no sealed-bid timer, and no side-by-side comparison matrix.**

---

## 2. What Will Be After Phase Complete (Target End State)

* **Database RFQ & Quote Schema (`backend/prisma/schema.prisma`)**:
  * `Rfq`: `id`, `rfqNumber` (`@unique`), `buyerOrgId`, `createdByUserId`, `slug`, `title`, `categoryId`, `subCategoryId`, `visibility` (`BROADCAST | DIRECT_INVITE`), `invitedSupplierOrgIds` (`String[]`), `deliveryCity`, `deliveryAddress`, `incoterms`, `bidDeadline` (`DateTime`), `deliveryDeadline` (`DateTime`), `isSealedBid` (`Boolean`), `preferredPaymentTerms`, `attachmentUrls` (`String[]`), `status` (`DRAFT | OPEN | UNDER_REVIEW | AWARDED | CANCELED`).
  * `RfqLineItem`: `id`, `rfqId`, `productId?` (optional catalog SKU link), `itemName`, `skuOrPartNo`, `specifications`, `quantity`, `unitOfMeasure`, `targetUnitPrice?`, `referenceImageUrl?`.
  * `Quote`: `id`, `rfqId`, `supplierOrgId`, `submittedByUserId`, `proformaNumber` (`PI-YYYY-XXXX`), `status` (`PENDING | SHORTLISTED | REVISED | ACCEPTED | REJECTED`), `shippingCost`, `vatPercent`, `vatAmount`, `subtotal`, `totalAmount`, `leadTimeDays`, `validUntil`, `notes`, `revisionNumber`, `isFlagged`, `flagReason`.
  * `QuoteLineItem`: `id`, `quoteId`, `rfqLineItemId`, `unitPrice`, `moq`, `lineTotal`, `notes`.
* **Backend Modules (`backend/src/rfqs/`, `backend/src/quotes/`)**:
  * `RfqsModule`: Create/publish Single (1-to-1 `DIRECT_INVITE`) or public `BROADCAST` multi-line BOQ RFQs, import CSV line items, browse open tenders (`GET /rfqs`), close/cancel tenders, and **RFQ Clarification Q&A** integrated with `ChatModule`.
  * `QuotesModule`:
    * Suppliers submit itemized quotes pricing each `RfqLineItem` + freight + VAT + lead time (`POST /quotes`) and export formal **Proforma Invoice PDFs** (`GET /quotes/:id/proforma-pdf`).
    * **Sealed Bid Protection**: Until `rfq.bidDeadline` passes (or status moves to `UNDER_REVIEW`), competing suppliers cannot see peer bids, and buyer sees bid count only unless configured as open-reverse bidding.
    * **Revision / Counter-Offer Flow**: Buyer can request a quote revision (`POST /quotes/:id/request-revision`), incrementing `revisionNumber` cleanly.
    * **Comparison Matrix API (`GET /rfqs/:id/compare`)**: Computes normalized landed cost per item, total freight + VAT, cheapest-per-line highlights, lead-time delta, and verified KYB / on-time delivery scorecards.
* **Tuned Queue Moderation (`backend/src/queues/`)**:
  * Adapt `ProposalQueueProcessor` -> `QuoteModerationProcessor` to scan quote notes for pre-award off-platform circumvention (`AntiCircumventionService`) and alert admins on anomalous duplicate/collusive pricing patterns.
* **Frontend UX (`frontend/features/rfqs/`, `frontend/features/quotes/`, `frontend/stores/useRfqCartStore.ts`)**:
  * **Persistent RFQ Basket Drawer**: Buyers browsing `/products` click `"Add to RFQ"` on multiple SKUs, adjust quantities in a silky slide-over drawer, and click `"Convert Basket to RFQ"` to prefill `/buyer/rfqs/new`.
  * **Visual BOQ Builder (`/buyer/rfqs/new`)**: Clean table with product thumbnail previews, CSV upload, spec PDF attachments, and delivery/deadline steppers.
  * **Quote Comparison Matrix (`/buyer/rfqs/[id]/quotes`)**: European architectural comparison sheet with sticky product row headers, tabular numeric alignment (`tabular-nums`), lowest-landed-cost indicator in Alpine Forest (`#1B3B32`), and 1-click **"Shortlist"** / **"Issue Purchase Order"**.

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Extend Prisma Schema (`backend/prisma/schema.prisma`)**
   * Add enums `RfqStatus`, `QuoteStatus`, `Incoterms`.
   * Create `Rfq`, `RfqLineItem`, `Quote`, `QuoteLineItem` with unique index `@@unique([rfqId, supplierOrgId])` (updating via `revisionNumber` rather than duplicate spam records) and compound indexes `@@index([status, bidDeadline])`, `@@index([buyerOrgId, status])`.
   * Run `npx prisma migrate dev --name add_rfqs_and_itemized_quotes`.
2. **Build `RfqsModule` (`backend/src/rfqs/`)**
   * Sub-services (<120 LOC each):
     * `rfqs.service.ts` (facade)
     * `rfq-creation-sub.service.ts` (line-item validation, auto-generating `RFQ-YYYY-XXXX` number, catalog SKU linking)
     * `rfq-search-sub.service.ts` (public open tender discovery by category, city, deadline, KYB-verified buyer filter)
     * `rfq-csv-parser.util.ts` (sanitized BOQ CSV parser for bulk line-item upload)
3. **Build `QuotesModule` & Comparison Matrix (`backend/src/quotes/`)**
   * Sub-services (<120 LOC each):
     * `quotes-submission-sub.service.ts` (validates every `RfqLineItem` is priced, calculates `subtotal`, `vatAmount`, `totalAmount` server-side using `Decimal` math, dispatches to BullMQ moderation queue)
     * `quotes-comparison-sub.service.ts` (enforces sealed-bid timing rules, normalizes multi-vendor bids into a matrix structure highlighting best unit price & fastest lead time)
     * `quotes-negotiation-sub.service.ts` (shortlist, reject, and revision request transitions)
4. **Update Frontend Stores & Feature Slices (`frontend/`)**
   * Add `useRfqCartStore.ts` (persisted via Zustand `persist` middleware) holding `{ productId, slug, title, imageUrl, uom, moq, desiredQty }[]`.
   * Build `RfqBasketDrawer.tsx` inside `features/rfqs/components/` triggered from `Navbar.tsx` and `/products`.
   * Build `BopLineItemsEditor.tsx`, `RfqFormView.tsx`, `QuoteSubmissionDrawer.tsx` (supplier side), and `QuoteComparisonMatrix.tsx` (buyer side) keeping every component `<120 LOC` and every `page.tsx` a pure Server Component.
   * Add 301/Next redirects or deprecation banners on legacy `/jobs/*` routes pointing to `/rfqs/*`.
5. **Write Vitest Specs (`backend/src/rfqs/*.spec.ts`, `backend/src/quotes/*.spec.ts`)**
   * Verify server-side line-item & VAT calculation accuracy, sealed-bid redaction before `bidDeadline`, and cross-org authorization checks.

---

## 4. Verification & Exit Criteria

* [x] Buyer can add catalog products into the persistent RFQ Basket Drawer and launch a pre-filled multi-line RFQ (`/buyer/rfqs/new?from=basket`).
* [x] Buyer can create a custom BOQ RFQ via form or CSV upload (`POST /buyer/rfqs/parse-csv`, `BoqLineItemsEditor`).
* [x] Suppliers submit itemized unit quotes (`POST /quotes`); sealed bids remain hidden until `bidDeadline` or status review (`QuotesComparisonSubService`).
* [x] `/buyer/rfqs/[id]/quotes` renders a tabular Quote Comparison Matrix accurately comparing landed unit prices, VAT, shipping, and lead times with Proforma PDF export.
* [x] `npm test` (backend: `39` files, `231` tests) and `npm run build` (backend & frontend) pass cleanly.
