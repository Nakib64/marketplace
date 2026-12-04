# Feature Plan: Progressive B2B Commission Tiers, VAT & Sample Pricing

## 1. Feature Goal
Replace the flat `10.0%` freelance commission with **progressive B2B order-value brackets**, transparent VAT/Tax line breakdowns, and low-friction sample order fees.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Single `PlatformSetting.platformFeePercentage` (`10.0%`) deducted uniformly from every contract.
* **Target v2:** Tiered percentage schedule stored in `PlatformSetting.commissionTiers` (`Json`), e.g.:
  * Orders `<= ৳100,000`: `5.0%`
  * Orders `৳100,001 – ৳1,000,000`: `3.5%`
  * Orders `> ৳1,000,000`: `2.0%`
  * Paid evaluation samples: optional flat or `5.0%` rate.

---

## 3. Pricing & Tax Invariants
* **Unit Price vs. VAT Separation:** Supplier catalog/quote prices display pre-VAT unit rates; `vatPercent` and `vatAmount` are calculated server-side and itemized cleanly on Quotes, POs, and Tax Invoices.
* **Zero-Drift Precision:** Every fee, VAT line, and net supplier release uses `Decimal(12, 2)` with explicit rounding rules (`round(..., 2)`).
* **Snapshot at PO Lock:** Commission bracket and VAT rate are frozen onto `PurchaseOrder` at formation so mid-order admin setting changes never alter active escrows.

---

## 4. Acceptance Criteria
* [ ] Pure utility calculates identical bracket fees on both backend (`OrdersModule`) and frontend previews.
* [ ] Admin can adjust commission brackets via `/settings/billing` with full audit logging.
* [ ] POs and Invoices show itemized `Subtotal + Freight + VAT = Escrow Total` and `Platform Fee` deduction transparently.
