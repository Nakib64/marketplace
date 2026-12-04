# Feature Plan: Bank Escrow Deposit Verification & Corporate Payout Queue

## 1. Feature Goal
Enable finance staff to reconcile incoming **Bank EFT/RTGS escrow deposit slips** from corporate buyers and disburse outgoing **corporate bank & MFS payouts** to verified suppliers safely.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/payouts/`, `backend/src/wallet/controllers/admin-withdrawals.controller.ts`):**
  * Processes `BKASH` and `NAGAD` freelancer withdrawal approvals/rejections with atomic wallet refunds.
* **Target v2:**
  * **Bank Escrow Deposit Reconciliation (`admin/app/orders/deposit-proofs/`):**
    * `GET /admin/orders/deposit-proofs`: Lists uploaded Bank EFT/RTGS slips (`bankName`, `transactionRef`, `transferDate`, `amount`, `slipUrl`).
    * `PATCH /admin/orders/deposit-proofs/:id/approve`: Atomic `$transaction` marks proof `VERIFIED` and transitions `PurchaseOrder` from `AWAITING_FUNDING` to `FUNDED` (returning `409 Conflict` if already processed).
    * `PATCH /admin/orders/deposit-proofs/:id/reject`: Rejects slip with reason and notifies buyer.
  * **Corporate Payout Queue (`admin/app/payouts/`):**
    * Filterable by `BANK_EFT`, `RTGS`, `CORPORATE_CHEQUE`, `BKASH`, `NAGAD`.
    * Approval modal requires external bank UTR/BEFTN or MFS transaction ID (`bankReference`); rejection requires reason and atomically restores `Organization.walletBalance`.

---

## 3. Acceptance Criteria
* [ ] Concurrent deposit-proof approvals or payout rejections cannot double-fund or double-refund (`409 Conflict`).
* [ ] Payouts above configurable threshold route into Phase 2 Maker-Checker 4-eyes queue.
