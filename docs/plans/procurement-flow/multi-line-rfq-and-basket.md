# Feature Plan: Multi-Line BOQ RFQs, Persistent Basket & Sealed Tenders

## 1. Feature Goal
Replace single-budget freelance `Job` postings with **multi-line B2B RFQs (Bills of Quantities)**, CSV/Excel import, a persistent **RFQ Basket Drawer**, and optional **sealed-bid tenders**.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** `Job` accepts a single `title`, `description`, `budget`, and `skills[]`.
* **Target v2:** `Rfq` + `RfqLineItem[]` (`productId?`, `itemName`, `skuOrPartNo`, `specifications`, `quantity`, `unitOfMeasure`, `targetUnitPrice?`, `referenceImageUrl?`), `visibility` (`BROADCAST | DIRECT_INVITE`), `invitedSupplierOrgIds` (`String[]`), `deliveryCity`, `incoterms`, `bidDeadline`, `deliveryDeadline`, `isSealedBid`.
  * **Single / Direct Invite (`DIRECT_INVITE`):** Sent privately 1-to-1 (or to shortlisted factories) directly from a product page or supplier storefront; hidden from public tender discovery.
  * **Broadcast RFQ (`BROADCAST`):** Published openly on `/rfqs` so any KYB-verified supplier in that category can submit a competitive quote.

---

## 3. API & UI Surface
* **Endpoints:** `POST /rfqs`, `POST /rfqs/import-csv`, `GET /rfqs`, `GET /rfqs/:id`, `PATCH /rfqs/:id/cancel`.
* **Frontend State & Routes:**
  * `useRfqCartStore` (Zustand persisted): Buyers add multiple SKUs from `/products` into a slide-over `RfqBasketDrawer` and click `"Convert to RFQ"`.
  * `/buyer/rfqs/new`: Multi-line BOQ builder supporting both Single-Vendor Direct RFQs and Broadcast Tenders, product thumbnails, spec PDF upload, and CSV import.
  * `/rfqs` & `/rfqs/[id]`: Public broadcast tender board with countdown badges and clarification Q&A.

---

## 4. Acceptance Criteria
* [ ] Buyers can send both private 1-to-1 Single/Invited RFQs and public Broadcast RFQs.
* [ ] Buyers can add catalog products to the RFQ Basket and prefill `/buyer/rfqs/new` in one click.
* [ ] Sealed RFQs restrict bid visibility until `bidDeadline` expires.
* [ ] CSV BOQ upload parses and validates row quantities and UoMs cleanly.
