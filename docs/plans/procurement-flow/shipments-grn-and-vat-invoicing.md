# Feature Plan: Shipment Tracking, GRN Photo Inspection & Automated VAT Invoicing

## 1. Feature Goal
Replace generic `"submit-work / approve-work"` text buttons with physical B2B fulfillment workflows: **Shipment Challans**, **Goods Receipt Note (GRN) Photo Inspection**, partial acceptance math, and downloadable **PO & VAT Invoice PDFs**.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** `submitWork` flips `FUNDED -> PENDING_APPROVAL`; `approveWork` flips `PENDING_APPROVAL -> COMPLETED`.
* **Target v2:**
  * **`Shipment`:** Supplier logs carrier, tracking/waybill number, estimated arrival, packaging photos, and delivery challan PDF (`IN_PRODUCTION -> DISPATCHED`).
  * **`GoodsReceiptNote` (`GRN`):** Buyer records `acceptedQty`, `rejectedQty`, inspection notes, and evidence photos (`ACCEPTED | PARTIAL | REJECTED`):
    * `ACCEPTED`: Releases final milestone net funds to supplier `Organization.walletBalance` and updates `onTimeDeliveryRate`.
    * `PARTIAL`: Releases proportional funds for accepted units and holds/disputes rejected quantities.
    * `REJECTED`: Escalates cleanly to `DISPUTED` with GRN photo dossier ready for arbitration.
  * **`Invoice`:** Auto-issues numbered tax invoice capturing Buyer/Supplier BIN/VAT numbers and generates downloadable PDFs (`GET /orders/:id/po-pdf`, `GET /orders/:id/invoice-pdf`).

---

## 3. Acceptance Criteria
* [ ] Suppliers must attach challan/tracking details to mark a PO `DISPATCHED`.
* [ ] Partial GRN releases calculate proportional net payout and fee with zero rounding drift.
* [ ] Downloadable PO and VAT Invoice PDFs reflect frozen line-item, tax, and organization BIN/VAT snapshots.
