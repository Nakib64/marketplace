# Phase 6: Admin KYB, Bank Reconciliation, B2B Taxonomy & Launch Hardening

**Objective:** Upgrade the Admin Command Center (`admin/` + `backend/src/admin/`) to govern corporate KYB onboarding, verify Bank EFT/RTGS escrow deposits, process corporate bank payouts, moderate product catalogs, resolve GRN photo disputes, and pass full end-to-end launch QA.

---

## 1. What Is Now (Current State)

* **Admin Frontend (`admin/app/`)**:
  * Route trees currently reflect freelance operations:
    * `admin/app/users/clients`, `admin/app/users/freelancers`
    * `admin/app/jobs/ai`, `admin/app/jobs/design`, `admin/app/jobs/development`, `admin/app/jobs/flagged`
    * `admin/app/skills/ai`, `admin/app/skills/business`, `admin/app/skills/design`, `admin/app/skills/tech`
    * `admin/app/analytics/clients`, `admin/app/analytics/freelancers`, `admin/app/analytics/jobs`, `admin/app/analytics/proposals`, `admin/app/analytics/cash-flow`
    * `admin/app/payouts`, `admin/app/disputes/[id]`, `admin/app/cms/*`, `admin/app/audit`, `admin/app/settings/*`
* **Admin Backend (`backend/src/admin/`)**:
  * Submodules: `analytics`, `audit`, `auth` (with TOTP 2FA), `disputes` (refund / release / split), `jobs`, `moderation` (`AntiCircumventionService`), `users` (`AdminUsersActionsService`).
  * `admin-analytics` tracks freelance GMV/escrow/withdrawals; `admin-disputes` compiles job + proposal + chat transcripts.
  * **Missing:** KYB verification queue, Bank EFT escrow deposit verification endpoint, Product Catalog moderation, Corporate bank payout ref handling, and GRN/Shipment dossier assembly.

---

## 2. What Will Be After Phase Complete (Target End State)

* **Admin Backend Upgrades (`backend/src/admin/`)**:
  * **KYB Governance (`admin/kyb/`)**:
    * `GET /admin/kyb/queue`: List organizations in `PENDING_REVIEW` with uploaded `KybDocument` files and `BankAccount` details.
    * `PATCH /admin/kyb/:orgId/verify`: Approve or reject KYB (individual doc rejection reasons or full org verification), audited via `AdminAuditInterceptor`.
    * `PATCH /admin/bank-accounts/:id/verify`: Confirm corporate bank account title matches verified KYB legal entity.
  * **Escrow Bank Deposit Reconciliation (`admin/orders/`)**:
    * `GET /admin/orders/deposit-proofs`: Queue of `EscrowDepositProof` slips (`PENDING`).
    * `PATCH /admin/orders/deposit-proofs/:id/approve`: Atomic `$transaction` marking proof `VERIFIED` and transitioning `PurchaseOrder.status` from `AWAITING_FUNDING` to `FUNDED`.
    * `PATCH /admin/orders/deposit-proofs/:id/reject`: Rejects slip with reason and notifies buyer.
  * **Corporate Payouts (`admin/withdrawals`)**:
    * Updated approval flow supporting `BANK_EFT` / `RTGS` UTR/beftn reference numbers alongside MFS references, plus configurable threshold triggering Phase 2 Maker-Checker 4-eyes sign-off.
  * **Catalog, Subscriptions & RFQ Moderation (`admin/moderation`, `admin/settings/subscriptions`)**:
    * Flag/unpublish non-compliant `CatalogProduct` SKUs, review anomalous RFQ/quote circumvention alerts, configure supplier `SubscriptionPlan` quotas/pricing/commission perks, and manage B2B procurement taxonomy (`Category` / `SubCategory` / `UnitOfMeasure` / `Certification` standards).
  * **B2B Dispute Arbitration (`admin/disputes`)**:
    * `GET /admin/disputes/:poId` dossier compiles: PO line items, milestones, `Shipment` challans, `GoodsReceiptNote` inspection photos (`acceptedQty` vs `rejectedQty`), and PO workroom chat transcript.
    * Existing `refund`, `release`, and `split` arbitration endpoints operate on `PurchaseOrder` & `Organization.walletBalance`.
  * **B2B Analytics (`admin/analytics`)**:
    * Executive KPIs: B2B GMV, Active PO Escrow TVL, Pending Bank Deposit Proofs, Pending EFT/MFS Payout Liability, KYB Approval Turnaround, and On-Time Fulfillment Rate.
* **Admin Frontend (`admin/app/`)**:
  * Realigned navigation & routes:
    * `/users/organizations` & `/users/kyb` (replaces `/users/clients` & `/users/freelancers` or keeps legacy view under archive tab)
    * `/orders/deposit-proofs` (Escrow Bank EFT/RTGS reconciliation queue)
    * `/catalog` & `/rfqs` (replacing software-only `/jobs/ai`, `/jobs/design`, etc.)
    * `/payouts` (filterable by `BANK_EFT`, `RTGS`, `BKASH`, `NAGAD`)
    * `/disputes/[id]` (displays GRN photo inspection comparison + shipment challan + proportional escrow splitter)
    * `/cms/*` (manages European luxury homepage product lookbooks, verified brand logos, and procurement metrics)

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Add Admin Backend KYB & Bank Reconciliation Modules (`backend/src/admin/`)**
   * Create `backend/src/admin/kyb/` (`admin-kyb.controller.ts`, `admin-kyb.service.ts`) guarded by `@AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)`.
   * Add `admin-deposit-proofs.controller.ts` & `admin-deposit-proofs.service.ts` enforcing atomic `PENDING -> VERIFIED` idempotency (`409 Conflict` if already processed).
   * Extend `admin-disputes-query.service.ts` and `admin-disputes-verdicts.service.ts` to aggregate `Shipment`, `GoodsReceiptNote`, and `PoLineItem` records and settle onto `Organization.walletBalance`.
2. **Update Admin Analytics & Financial Reconciliation (`backend/src/admin/analytics/`)**
   * Update `admin-financials.service.ts` and `admin-liquidity.service.ts` to aggregate `Organization.walletBalance` + active `PurchaseOrder` escrow (`FUNDED`, `IN_PRODUCTION`, `DISPATCHED`, `PARTIALLY_RECEIVED`, `DISPUTED`) against SSLCommerz + verified `EscrowDepositProof` inflows minus approved `Withdrawal` payouts.
3. **Seed B2B Categories, CMS & Initial Catalog (`backend/prisma/seed.ts`)**
   * Replace software categories with B2B procurement categories and attributes from Phase 0.
   * Update `HomepageCms` seed values to match the European minimalist luxury product showcase copy and imagery.
4. **Update Admin Portal UI (`admin/app/`)**
   * Build `/users/kyb` document inspection split-screen (PDF/image preview left, legal registration comparison & Approve/Reject controls right).
   * Build `/orders/deposit-proofs` reconciliation table with slip preview modal and bank reference confirmation.
   * Refactor `/disputes/[id]` to show side-by-side **Supplier Dispatch Photos vs. Buyer GRN Inspection Photos**, challan PDF link, and proportional escrow split preview.
   * Reorganize sidebar navigation (`admin/app/categories`, `/catalog`, `/rfqs`, `/payouts`, `/cms`, `/settings/security` including Circuit Breakers).
5. **Run Full Verification & Launch Readiness Suite**
   * Backend: `npx tsc --noEmit`, `npm test` (Vitest unit & integration suite), `npm run build`, and `GET /health` check (PostgreSQL + Redis + BullMQ).
   * Frontend & Admin: `npx tsc --noEmit` and `npm run build` across both `frontend/` and `admin/`.
   * End-to-End Dry Run (Staging):
     1. Register Buyer Org & Supplier Org -> Upload KYB Docs -> Admin Approves KYB & Bank Account.
     2. Supplier creates Product SKU with 4:5 studio photos & 3 MOQ price tiers.
     3. Buyer browses `/` and `/products` (European luxury UI), adds items to RFQ Basket, submits Multi-Line BOQ RFQ.
     4. Supplier submits itemized quote -> Buyer compares in Quote Matrix -> Finance Approver signs off PO -> Buyer uploads Bank EFT proof (and tests SSLCommerz sandbox).
     5. Admin verifies Bank deposit -> Supplier uploads Dispatch Challan -> Buyer submits GRN inspection -> Atomic milestone payout hits Supplier Org wallet -> Supplier requests `BANK_EFT` payout -> Admin approves with reference -> Both submit double-blind Scorecard reviews.

---

## 4. Verification & Exit Criteria

* [x] Admin KYB queue approves/rejects corporate documents and verified bank accounts with full `AuditLog` entries.
* [x] Admin Bank Deposit Reconciliation activates PO escrow idempotently without double-crediting.
* [x] Dispute dossier renders GRN photos + challan + evidence and executes atomic split/refund/release verdicts.
* [x] Financial reconciliation report confirms `0.00` BDT variance across wallets, active PO escrow, inflows, and payouts.
* [x] `backend`, `frontend`, and `admin` all pass `tsc --noEmit`, unit tests, and production `build` cleanly (verified via API E2E dry run & SSR probes; interactive Chromium UI walkthrough pending Chrome remote debugging).
