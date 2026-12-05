# Phase 0: Product Model, Brand Identity & Domain Decisions Lock

**Objective:** Lock all business rules, brand identity, B2B commission tiers, legal/compliance fields, and studio photography sourcing before writing migrations or UI components.

---

## 1. What Is Now (Current State)

* **Brand Identity (`frontend/app/layout.tsx`, `frontend/components/layout/Navbar.tsx`, `backend/src/cms/services/cms.service.ts`)**:
  * Hardcoded to `"Banglance"` (`banglance.saasfactry.com`), Upwork-inspired tagline `"How work should work"`, and freelance SEO metadata (`"hire developers Bangladesh"`, `"bKash freelancer payout"`).
  * `HomepageCms` in `backend/prisma/schema.prisma` defaults to `"Banglance Marketplace • 100% Milestone Protection"` and sample brands `['Microsoft', 'Airbnb', 'Automattic', 'Bissell', 'GoDaddy']`.
* **Commercial Model (`backend/prisma/schema.prisma`)**:
  * Flat `platformFeePercentage: Float @default(10.0)` in `PlatformSetting`.
  * Single currency assumption (`৳ BDT`), SSLCommerz checkout, and `WithdrawalMethod` limited to `BKASH` | `NAGAD`.
* **Categories & Attributes (`Category`, `SubCategory`, `Skill`)**:
  * Seeded/hardcoded in `Navbar.tsx` and `CategoryGrid.tsx` for software services (`Development & IT`, `AI Services`, `Design & Creative`).
* **Visual Assets (`frontend/features/home/`)**:
  * Zero product photography in the codebase; only 3 Unsplash avatar thumbnails inside `Testimonials.tsx`.

---

## 2. What Will Be After Phase Complete (Target End State)

* **Locked Brand & Domain Identity**:
  * Finalized B2B procurement brand name, domain URL, support email, and corporate legal entity footer copy.
  * Updated SEO metadata dictionary, OpenGraph brand imagery specs, and B2B CMS seed payload.
* **Locked Procurement Business Rules**:
  * Chosen commercial scope: **Hybrid Product Catalog (Fixed/Tiered MOQ) + Structured Multi-Line RFQ** for physical B2B goods (plus optional allied industrial services).
  * Finalized **Tiered Commission Schedule** (e.g., `5.0%` under `৳100,000`, `3.5%` for `৳100,000–৳1,000,000`, `2.0%` above `৳1,000,000`) instead of freelance `10.0%`.
  * Finalized **Payment & Credit Rules**: SSLCommerz for instant SME/sample orders + **Bank EFT/RTGS Escrow Proof** for corporate POs + milestone splits (e.g., `30% Advance / 70% Upon GRN`).
  * Finalized **KYB Compliance Matrix**: Mandatory docs (`Trade License`, `e-TIN`, `VAT/BIN Certificate`) vs. optional trust certs (`ISO 9001`, `BSTI`, `OEKO-TEX`, `Bank Solvency`).
* **Curated Studio Photography & B2B Taxonomy Seed Plan**:
  * Defined list of 6–8 launch procurement verticals (e.g., Packaging & Corrugated, Textiles & RMG Accessories, Industrial Hardware & Fasteners, Corporate IT & Networking, Safety & PPE, Hospitality & Office Furniture) with studio photo aspect ratios (`4:5`, `16:10`).

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Confirm Commercial & Compliance Parameters (Founder/Product Sign-Off)**
   * Document decisions in a shared config spec (env + seed constants):
     * Brand Name, Logo Wordmark, Domain (`NEXT_PUBLIC_SITE_URL`), and Support Contact.
     * B2B Commission Brackets + VAT/Tax handling (whether supplier unit prices are VAT-exclusive and platform auto-adds `VAT %` at quote/PO level).
     * Minimum & maximum SSLCommerz transaction threshold (above which frontend routes buyer to Corporate Bank EFT/RTGS upload).
2. **Prepare B2B Taxonomy & Sample Catalog Dataset**
   * Author a deterministic seed JSON (`backend/prisma/seeds/b2b-taxonomy.json`) replacing software skills with industrial specs (`GSM`, `Material Grade`, `Dimensions`, `Certification`, `Incoterms`, `Unit of Measure`: `pcs`, `kg`, `ton`, `carton`, `roll`, `meter`).
   * Prepare 12–20 studio-lit sample product images (neutral `#F4F3EF` or architectural industrial lookbook shots) stored cleanly in `backend/uploads/seed/` or verified CDN bucket for Phase 1 & Phase 3 UI development.
3. **Define Environment Variables Matrix Updates (`docs/backend/operations/environment-matrix.md`)**
   * Plan new configuration keys needed in later phases: `UPLOAD_STORAGE_DRIVER` (`local | s3`), `S3_BUCKET`, `S3_PUBLIC_BASE_URL`, `COMPANY_ESCROW_BANK_NAME`, `COMPANY_ESCROW_ACCOUNT_NO`, `COMPANY_ESCROW_ROUTING_NO` (displayed when buyers pay via Bank EFT/RTGS).

---

## 4. Exit Criteria Checklist

* [x] Brand name (`MERIDIAN` / `Meridian Procurement Ltd.`), domain, and B2B positioning copy locked in `BRAND` config, auth metadata, `MailService`, and `HomepageCms`.
* [x] Tiered commission schedule & SSLCommerz vs. Bank EFT threshold documented & configured (`5% / 3.5% / 2%`, `sslcommerzMaxLimit = 500000`, `COMPANY_ESCROW_*` endpoints).
* [x] Mandatory KYB documents list finalized (`TRADE_LICENSE`, `TIN`, `VAT_BIN`) alongside verified corporate bank accounts.
* [x] Launch B2B category taxonomy (6 verticals: Packaging, Textiles, Hardware, Corporate IT, Safety & PPE, Furniture) seeded in `seed-catalog.ts`.
* [x] Curated product showcase imagery assembled for Phase 1 & Phase 3.
