# Feature Plan: Visual Supplier Storefronts, Workrooms & PO Console UI

## 1. Feature Goal
Create luxury-minimalist **Verified Supplier Storefronts**, streamlined **Real-Time Clarification & PO Workrooms**, and an intuitive **Order & GRN Inspection Console**.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Text-heavy `/freelancers/[id]` dossier (`TalentDossierView`), basic `/messages`, and minimal `/contracts/[id]`.
* **Target v2:**
  * **Supplier Showroom (`/suppliers` & `/suppliers/[slug]`):** `16:9` factory/warehouse banner, KYB Verified + ISO/BSTI badges, `4:5` catalog grid, production capacity metrics, and 4-axis double-blind Vendor Scorecard.
  * **Real-Time Workroom (`/messages`):** Clean monochrome Socket.io messenger linked to RFQ clarifications and active POs, supporting spec PDF/CAD attachments and typing/read indicators.
  * **PO & GRN Console (`/orders/[id]`):** Split visual timeline (`PO Approved -> Escrow Funded -> Dispatched -> GRN Inspected -> Settled`), Bank EFT slip upload modal, Shipment Challan viewer, **GRN Photo Inspection gallery**, and 1-click PO/VAT Invoice PDF download.

---

## 3. Acceptance Criteria
* [ ] Every page route stays a pure Server Component orchestrator (`metadata` exported, zero `'use client'`).
* [ ] All client leaf modules remain `<120 LOC` inside `features/organizations/`, `features/chat/`, and `features/orders/`.
* [ ] Public supplier endpoints and UI render zero raw user emails or billing secrets.
