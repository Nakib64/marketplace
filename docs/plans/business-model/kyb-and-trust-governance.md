# Feature Plan: Corporate KYB Verification & Double-Blind Vendor Scorecards

## 1. Feature Goal
Establish institutional B2B buyer and supplier trust through mandatory **Know Your Business (KYB)** verification and multi-metric **double-blind Vendor Scorecards**.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Individual email verification + single 1–5 star `Review` (`rating`, `feedback`, `counterFeedback`).
* **Target v2:**
  * **KYB Verification (`KybDocument`):** Collects Bangladesh corporate identifiers (`Trade License`, `e-TIN`, `VAT/BIN Certificate`, `Bank Solvency`, plus optional `ISO 9001` / `BSTI` / `OEKO-TEX` quality certs).
  * **Gated Privileges:** `UNVERIFIED` organizations can browse catalogs; `VERIFIED` KYB status unlocks publishing catalog SKUs, submitting sealed quotes, and receiving corporate payouts.
  * **Vendor Scorecard (`Review` Extension):** Preserves double-blind simultaneous reveal while capturing 4 procurement axes (`Quality`, `On-Time Delivery`, `Documentation Accuracy`, `Communication`) feeding `Organization.onTimeDeliveryRate` and `Organization.rating`.

---

## 3. Trust Badges & Visibility
* Verified organizations display subtle Alpine Forest (`#1B3B32`) verification marks (`KYB VERIFIED`, `ISO 9001`, `ON-TIME 98%`) across product cards, quote comparison matrices, and supplier storefronts.

---

## 4. Acceptance Criteria
* [ ] Organizations transition cleanly through `UNVERIFIED -> PENDING_REVIEW -> VERIFIED / REJECTED`.
* [ ] Unverified suppliers cannot list public products or withdraw funds.
* [ ] Double-blind review reveal and one-time counter-response remain intact with 4-axis scorecard aggregation.
