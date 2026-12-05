# Feature Plan: Supplier Subscriptions, Quotas & Plan Rules

## 1. Feature Goal
Support recurring **Supplier Membership Tiers** alongside transaction commissions, giving Super Admins configurable subscription pricing, SKU catalog quotas, and storefront/commission perks for Manufacturers, Distributors, and Exporters.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** No subscription tiers exist; every freelancer shares identical platform limits and a flat `10.0%` fee.
* **Target v2:**
  * **`SubscriptionPlan`:** `id`, `slug` (`FREE | VERIFIED_PRO | ENTERPRISE`), `name`, `monthlyPrice`, `annualPrice`, `maxPublishedSkus`, `featuredSlotQuota`, `commissionDiscountBps` (e.g., `-50 bps` off base bracket), `rfqMonthlyBidQuota`, `isActive`.
  * **`OrganizationSubscription`:** `id`, `organizationId`, `planId`, `billingCycle` (`MONTHLY | ANNUAL`), `status` (`ACTIVE | PAST_DUE | CANCELED | EXPIRED`), `currentPeriodStart`, `currentPeriodEnd`, `paymentMethod` (`SSLCOMMERZ | BANK_EFT_PROOF`), `invoiceNumber`.

---

## 3. Core Commercial & Entitlement Rules
* **Server-Enforced Quotas:** `CatalogModule` checks active plan `maxPublishedSkus` before publishing new SKUs; `QuotesModule` enforces monthly bid quotas for free-tier suppliers.
* **Graceful Downgrade Protection:** Expiring back to `FREE` unpublishes excess SKUs smoothly without deleting historical `Quote`, `PurchaseOrder`, or `Invoice` records.
* **Admin Control:** Super Admins configure plan pricing, quotas, and commission discounts inside `admin/app/settings/subscriptions` with full `AdminAuditInterceptor` logging.

---

## 4. Acceptance Criteria
* [ ] Super Admin can create, price, and adjust quota/commission perks per supplier subscription tier.
* [ ] Upgrading via SSLCommerz or verified Bank EFT activates perks and increases SKU limits atomically.
* [ ] Commission calculation applies active supplier subscription discounts transparently when locking a `PurchaseOrder`.
