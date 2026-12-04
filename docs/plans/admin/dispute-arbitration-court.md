# Feature Plan: B2B Dispute Arbitration Court (GRN & Challan Dossiers)

## 1. Feature Goal
Empower staff arbitrators to resolve disputed Purchase Orders using **complete physical fulfillment dossiers**—BOQ specs, shipping challans, GRN inspection photos, and workroom chat logs—and execute atomic settlements.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/disputes/[id]/`, `backend/src/admin/disputes/`):**
  * Aggregates job + proposal + chat transcript and executes atomic `forceRefundToClient`, `forceReleaseToFreelancer`, and proportional `resolveSplitSettlement`.
* **Target v2:**
  * **B2B Evidentiary Dossier (`GET /admin/disputes/:poId`):** Adds `PoLineItem` frozen specs, `PoMilestone` ledger, `Shipment` carrier/challan PDFs + dispatch packaging photos, and `GoodsReceiptNote` (`acceptedQty`, `rejectedQty`, buyer damage/defect photos).
  * **Interactive Proportional Escrow Splitter (`admin/app/disputes/[id]/`):** Slider splits remaining unreleased escrow between Buyer refund % (for damaged/short units) and Supplier release % (for accepted units), previewing exact tiered platform fee and net BDT settlement before confirmation.

---

## 3. Acceptance Criteria
* [ ] Dossier displays side-by-side **Supplier Dispatch Photos vs. Buyer GRN Inspection Photos**.
* [ ] Split, full-refund, and full-release verdicts execute atomically on unreleased escrow and record permanent `Refund` + `AuditLog` entries.
