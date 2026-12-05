# Feature Plan: Platform Settings, Circuit Breakers, Audit Explorer & Maker-Checker

## 1. Feature Goal
Provide operational kill switches, progressive fee/gateway settings, immutable audit inspection, and Phase 2 dual-authorization controls.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/settings/`, `admin/app/audit/`, `backend/src/contracts/controllers/admin-settings.controller.ts`, `backend/src/admin/audit/`):**
  * Redis-backed kill switches (`KILL_SWITCH_PAYOUTS`, `KILL_SWITCH_ESCROW`, `MAINTENANCE_MODE`) enforced by `CircuitBreakerGuard` with 5s local cache.
  * `AdminAuditInterceptor` logs mutating `/admin/*` requests to `AuditLog` with credential scrubbing.
* **Target v2 Additions:**
  * **B2B Billing & SLA Settings (`admin/app/settings/billing/`):** Edit progressive commission brackets (`PlatformSetting.commissionTiers`), `sslcommerzMaxLimit`, GRN auto-approval SLA hours, and double-blind review auto-reveal days.
  * **Supplier Subscription Plans (`admin/app/settings/subscriptions/`):** Create/update `SubscriptionPlan` tiers (`FREE`, `VERIFIED_PRO`, `ENTERPRISE`), pricing, SKU quotas, and commission discounts.
  * **Phase 2 Maker-Checker Queue (`admin/app/approvals/`):** 4-eyes approval workflow (`AdminActionRequest`) for high-value payouts (`> ৳25,000`), commission bracket updates, and org unbans.
  * **Phase 2 Visual JSON Diff Audit (`admin/app/audit/`):** Side-by-side before/after RFC 6902 diff viewer + tamper-evident SHA-256 hash chain verification badge.

---

## 3. Acceptance Criteria
* [x] Emergency circuit breakers toggle via `/admin/settings/circuit-breakers/toggle` with mandatory audit reason.
* [ ] Admin settings UI edits progressive B2B commission tiers and SSLCommerz ceiling cleanly.
* [ ] Phase 2 audit inspector highlights tampered rows if hash chain breaks.
