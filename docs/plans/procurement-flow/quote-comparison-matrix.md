# Feature Plan: Itemized Vendor Quotes & Side-by-Side Quote Comparison Matrix

## 1. Feature Goal
Upgrade simple cover-letter proposals into **itemized vendor quotes** with a high-clarity **side-by-side Quote Comparison Matrix** for procurement evaluation.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** `Proposal` holds one `bidAmount` and a `coverLetter`.
* **Target v2:** `Quote` + `QuoteLineItem[]` (`unitPrice`, `moq`, `lineTotal`), `proformaNumber` (`PI-YYYY-XXXX`), `shippingCost`, `vatPercent`, `vatAmount`, `totalAmount`, `leadTimeDays`, `validUntil`, `revisionNumber`.

---

## 3. API & UI Surface
* **Endpoints:**
  * `POST /quotes/rfq/:rfqId` (prices every line item; server calculates `subtotal`, `vatAmount`, `totalAmount` and assigns `proformaNumber`).
  * `GET /quotes/:id/proforma-pdf` (generates a formal supplier-issued **Proforma Invoice PDF** with seller/buyer trade license, BIN/VAT headers, Incoterms, line items, and validity period for corporate finance/L/C review prior to PO lock).
  * `POST /quotes/:id/request-revision` & `PATCH /quotes/:id/revise` (structured counter-offer loop updating Proforma revision).
  * `GET /rfqs/:id/compare` (Comparison Matrix payload highlighting lowest unit price per line, fastest lead time, and supplier KYB + on-time scorecard).
* **Frontend Route:** `/buyer/rfqs/[id]/quotes` — Architectural comparison matrix table with sticky SKU thumbnails, `tabular-nums` column alignment, Alpine Forest best-value markers, Proforma Invoice download, and `"Shortlist"` / `"Award PO"` actions.

---

## 4. Acceptance Criteria
* [ ] One active quote per `(rfqId, supplierOrgId)` enforced at DB level (`revisionNumber` tracks counter-offers).
* [ ] Suppliers can issue and buyers can download a stamped **Proforma Invoice (PI) PDF** from any active or revised quote before funding a PO.
* [ ] Matrix API redacts competitor pricing on `isSealedBid` tenders until `bidDeadline` passes.
* [ ] All totals compute server-side using `Decimal(12, 2)`.
