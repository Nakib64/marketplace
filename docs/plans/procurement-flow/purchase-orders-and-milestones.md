# Feature Plan: Purchase Orders, Finance Approval & Split Escrow Milestones

## 1. Feature Goal
Evolve single-lump-sum `Contract` objects into formal **Purchase Orders (POs)** supporting internal finance sign-offs and multi-milestone escrow splits.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Accepting a proposal creates one `Contract` (`FUNDED`) with one `escrowAmount` and one final `approveWork` release.
* **Target v2:**
  * `PurchaseOrder` (`poNumber`, `PoLineItem[]`, `subtotal`, `vatAmount`, `shippingCost`, `platformFee`, `escrowAmount`, `releasedAmount`).
  * **Internal Approval Gate:** If PO total exceeds creator's `OrganizationMember.approvalLimit`, status enters `PENDING_INTERNAL_APPROVAL` until a `FINANCE_APPROVER` / `ORG_OWNER` signs off.
  * **Milestone Splits (`PoMilestone`):** Configurable stage releases (e.g., `30% Advance` / `40% Dispatch Challan` / `30% GRN Acceptance`).

---

## 3. API & UI Surface
* **Endpoints:**
  * `POST /orders/direct` (catalog SKU PO) & `POST /orders/from-quote/:quoteId` (RFQ award PO).
  * `POST /orders/:id/internal-approve` & `POST /orders/:id/internal-reject`.
  * `POST /orders/:id/fund/sslcommerz` & `POST /orders/:id/fund/deposit-proof`.
* **Frontend Routes:** `/orders/[id]` (PO status rail + milestone lock/release tracker) and `/buyer/approvals` (Finance sign-off inbox).

---

## 4. Acceptance Criteria
* [ ] PO totals freeze `PoLineItem`, `vatAmount`, and tiered `platformFee` at award time.
* [ ] Officers cannot bypass `approvalLimit` by splitting or modifying PO amounts post-creation.
* [ ] Every milestone fund release executes inside an atomic `$transaction`.
