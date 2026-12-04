# Feature Plan: Corporate Payment & Payout Rails (SSLCommerz + Bank EFT/RTGS)

## 1. Feature Goal
Support high-value corporate procurement transactions that exceed mobile wallet (`bKash`/`Nagad`) or gateway card limits by adding **Corporate Bank EFT/RTGS Escrow Deposits** and **Verified Corporate Bank Payouts** alongside SSLCommerz.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Escrow funded via SSLCommerz (or user wallet); payouts restricted strictly to `WithdrawalMethod` (`BKASH | NAGAD`).
* **Target v2:**
  * **Buyer Funding Rails:**
    * Instant checkout via **SSLCommerz** (cards, MFS, net-banking up to configured `sslcommerzMaxLimit`).
    * **Bank Transfer / RTGS / Cheque Slip (`EscrowDepositProof`)** for large corporate POs, verified by finance staff before activating `FUNDED` escrow.
  * **Supplier Payout Rails:**
    * Expand `WithdrawalMethod` to `BANK_EFT | RTGS | CORPORATE_CHEQUE | BKASH | NAGAD`.
    * Require KYB-matched `BankAccount` verification before releasing corporate bank payouts.

---

## 3. Financial Guardrails
* **Atomic Balance Lock:** Every payout request reserves `Organization.walletBalance` inside a `$transaction` with conditional `walletBalance: { gte: amount }`.
* **Idempotent Funding:** SSLCommerz IPN and Bank EFT Slip verification each prevent double-activation via `409 Conflict` / idempotent checks.

---

## 4. Acceptance Criteria
* [ ] Orders above `sslcommerzMaxLimit` automatically guide buyers to Bank EFT/RTGS escrow instructions and slip upload.
* [ ] Suppliers can save and verify corporate bank accounts matching their KYB legal entity name.
* [ ] Rejected payouts atomically restore `Organization.walletBalance`.
