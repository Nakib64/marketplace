# Feature Plan: Executive Telemetry, Treasury KPIs & Ledger Reconciliation

## 1. Feature Goal
Provide platform executives and finance auditors with real-time visibility into B2B GMV, active PO escrow TVL, commission revenue, payout liabilities, and treasury solvency.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/dashboard/`, `admin/app/analytics/`, `backend/src/admin/analytics/`):**
  * Tracks freelance GMV, net commission, active escrow contracts, category performance, and date-bounded timeline buckets.
* **Target v2 B2B Metrics:**
  * **B2B KPIs:** Cumulative PO GMV (all-time & 30d), Active PO Escrow TVL (`FUNDED`, `IN_PRODUCTION`, `DISPATCHED`, `PARTIALLY_RECEIVED`), Net Tiered Commission Revenue, Pending Bank EFT Deposit Proofs, Pending Corporate Payout Liability, KYB Approval Turnaround, and On-Time Fulfillment Rate.
  * **Real-Time Reconciliation (`GET /admin/analytics/reconciliation`):** Compares `(active PO escrow + organization wallets + pending withdrawals)` against `(SSLCommerz deposits + verified Bank EFT deposits - approved payouts)`, flagging any non-zero variance immediately.

---

## 3. Acceptance Criteria
* [ ] Analytics queries use SQL `date_trunc` / bounded date filters (never full-table Node scans).
* [ ] Treasury reconciliation reports `0.00` BDT variance across test deposits, GRN splits, and payouts.
* [ ] Dashboard charts and operational feeds live-update for pending KYB, deposit proofs, and payouts.
