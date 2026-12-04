# Feature Plan: Atomic Escrow Ledger, Concurrency Safety & FinOps Reconciliation

## 1. Feature Goal
Guarantee **zero financial drift** and eliminate race conditions on wallet locks, milestone escrow releases, dispute splits, and corporate payouts.

---

## 2. Implemented & Target State
* **Atomic Conditional Guards (Implemented):**
  * `WalletService` (`requestWithdrawal`, `approveWithdrawal`, `rejectWithdrawal`, `refundContract`), `ContractFormationSubService`, `ContractLifecycleSubService`, and `AdminDisputesVerdictsService` enforce conditional `updateMany` preconditions (`walletBalance: { gte: amount }`, expected `status`) inside `prisma.$transaction`.
  * All money columns use PostgreSQL `NUMERIC(12, 2)` / Prisma `Decimal(12, 2)`.
* **v2 B2B FinOps Expansion:**
  * Migrate balance ownership to `Organization.walletBalance`, freeze progressive `PlatformSetting.commissionTiers` and VAT snapshots on `PurchaseOrder`, support multi-milestone partial releases on GRN acceptance, and verify Bank EFT/RTGS `EscrowDepositProof` slips idempotently.
  * Add `GET /admin/analytics/reconciliation` comparing active PO escrow + org wallet liabilities against SSLCommerz + Bank EFT inflows minus payouts.

---

## 3. Acceptance Criteria
* [x] Concurrent withdrawal/approval race tests verified in Vitest (`wallet.service.spec.ts`, `contracts.service.spec.ts`).
* [ ] Partial GRN release math verified with 0.00 BDT variance across subtotal, VAT, and tiered fees.
* [ ] Daily/on-demand reconciliation report verifies zero ledger drift.
