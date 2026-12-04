# B2B Product Procurement Transformation — Phase-by-Phase Execution Playbooks

This directory breaks down the [B2B Product Procurement Transformation Plan](../plans/b2b-procurement-transformation-plan.md) into self-contained, executable phase blueprints.

Every phase file follows the same structure:
1. **What Is Now** — Exact audit of current files, Prisma models, APIs, and UI components in the repository.
2. **What Will Be After Phase Complete** — Exact target database tables, endpoints, routes, visual design, and test coverage.
3. **How It Can Be Executed** — Concrete step-by-step build instructions, exact file paths, schema/service/component layouts, and verification commands.

---

## Execution Dependency Flow

```mermaid
flowchart LR
    P0[Phase 0: Brand, Product & Rail Lock] --> P1[Phase 1: European Luxury Design System & Visual Homepage]
    P0 --> P2[Phase 2: Organizations, Team RBAC & KYB Foundation]
    P1 --> P3[Phase 3: Media Pipeline & Visual Product Catalog]
    P2 --> P3
    P3 --> P4[Phase 4: Multi-Line RFQs & Quote Comparison Matrix]
    P2 --> P5[Phase 5: POs, Milestone Escrow, GRN & Bank Rails]
    P4 --> P5
    P5 --> P6[Phase 6: Admin KYB, Reconciliation & Launch QA]
```

---

## Phase Index

| Phase | File | Primary Focus | Target Area |
|---|---|---|---|
| **Phase 0** | [00-product-brand-and-domain-lock.md](./00-product-brand-and-domain-lock.md) | Brand identity, B2B commission tiers, payment rails, sample photography & CMS copy lock | Product & Config |
| **Phase 1** | [01-design-system-and-visual-overhaul.md](./01-design-system-and-visual-overhaul.md) | Replace `#14a800` text-heavy Upwork UI with image-first European minimalist luxury + `motion` | `frontend/` |
| **Phase 2** | [02-organizations-and-kyb-foundation.md](./02-organizations-and-kyb-foundation.md) | `Organization`, `OrganizationMember`, `KybDocument`, `BankAccount`, org guards & limits | `backend/` & Prisma |
| **Phase 3** | [03-visual-product-catalog-and-media-pipeline.md](./03-visual-product-catalog-and-media-pipeline.md) | Multi-angle `UploadModule`, `CatalogModule`, `/products`, `/products/[slug]`, MOQ scrubber, Quick-Inspect | `backend/` & `frontend/` |
| **Phase 4** | [04-multi-line-rfq-and-quote-matrix.md](./04-multi-line-rfq-and-quote-matrix.md) | Multi-line BOQ RFQs, sealed tenders, persistent RFQ basket, Quote Comparison Matrix | `backend/` & `frontend/` |
| **Phase 5** | [05-purchase-orders-escrow-grn-and-bank-rails.md](./05-purchase-orders-escrow-grn-and-bank-rails.md) | Purchase Orders, Milestone Escrow, Bank EFT/RTGS proof, Shipments, GRN inspection, VAT Invoices & Scorecards | `backend/` & `frontend/` |
| **Phase 6** | [06-admin-kyb-reconciliation-and-launch.md](./06-admin-kyb-reconciliation-and-launch.md) | Admin KYB review, Bank escrow deposit verification, EFT payouts, B2B CMS/taxonomy & E2E verification | `admin/` & `backend/` |

---

## Non-Negotiable Engineering Guardrails Across All Phases
* **Backend Modularity:** Follow the existing Facade + `<120 LOC` Sub-Service convention (`docs/backend/README.md`).
* **Frontend Architecture:** Keep every `page.tsx` a pure Server Component (`metadata` export, no `'use client'`) and keep client leaves `<120 LOC` (`docs/frontend/work-patterns.md`).
* **Zero Financial Drift:** Every balance, escrow hold, GRN release, split settlement, and bank payout executes inside atomic Prisma `$transaction` blocks with `Decimal(12, 2)` precision.
* **Image-First European Luxury:** Zero text-wall cards, zero `#14a800` Upwork accents, disciplined `4:5`/`1:1` studio frames, Warm Alabaster (`#FAF9F6`) + Obsidian Ink (`#141413`), and `[0.22, 1, 0.36, 1]` motion physics (`docs/frontend/design-patterns.md`).
