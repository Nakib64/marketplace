# Feature Plan: Catalog, RFQ & Anti-Circumvention Moderation + B2B CMS/Taxonomy

## 1. Feature Goal
Moderate B2B catalog listings, RFQs, quotes, and chat threads for prohibited goods or off-platform circumvention, while managing B2B product taxonomy and the European luxury homepage CMS.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/jobs/`, `admin/app/categories/`, `admin/app/skills/`, `admin/app/cms/`, `backend/src/admin/moderation/`):**
  * Moderates flagged freelance jobs/proposals/messages/reviews (`AntiCircumventionService`) and manages software categories/skills + `HomepageCms`.
* **Target v2:**
  * **Catalog & RFQ Moderation (`admin/app/catalog/`, `admin/app/rfqs/`):** Flag or unpublish non-compliant SKUs, misleading photography, or prohibited items; review pre-award circumvention alerts on open RFQ quotes & chats (relaxing contact rules cleanly post-PO award).
  * **B2B Taxonomy Management (`admin/app/categories/`):** Manage industrial categories, subcategories, standardized `UnitOfMeasure` options, and spec attributes (`GSM`, `Grade`, `Certification`).
  * **Visual CMS (`admin/app/cms/`):** Manage homepage product mosaic imagery, category lookbook banners, verified partner logos, and B2B procurement metrics—eliminating legacy `"Banglance"` freelance copy.

---

## 3. Acceptance Criteria
* [ ] Software-only `/jobs/ai`, `/skills/tech` sub-routes replaced with B2B `/catalog` and `/rfqs` queues.
* [ ] `HomepageCms` schema and admin CMS editors support lookbook & hero gallery image URLs.
