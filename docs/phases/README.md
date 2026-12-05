# Execution Phases (`docs/phases/`)

Chronological rollout playbooks turning the feature specs in [`docs/plans/`](../plans/README.md) into executable stages. Each phase file shows **What Is Now**, **What Will Be After Phase Complete**, **Step-by-Step Execution**, and **Exit Criteria**.

---

## Execution Flow

```mermaid
flowchart LR
    P0[00 Brand & Rail Lock] --> P1[01 European Luxury UI]
    P0 --> P2[02 Orgs & KYB]
    P1 --> P3[03 Media & Visual Catalog]
    P2 --> P3
    P3 --> P4[04 Multi-Line RFQ & Matrix]
    P2 --> P5[05 PO, Escrow, GRN & Bank]
    P4 --> P5
    P5 --> P6[06 Admin KYB & Launch QA]
```

---

## Phase Menu

| Phase | Target Area | Status | Focus | Playbook |
|---|---|---|---|---|
| **00** | Product & Config | Locked & Seeded (`v0.6.0`) | Brand identity (`MERIDIAN`), B2B commission tiers, escrow bank rails & 6 launch verticals | [00-product-brand-and-domain-lock.md](./00-product-brand-and-domain-lock.md) |
| **01** | `frontend/` | Released on `main` (`v0.2.0`) | Warm Alabaster/Obsidian UI tokens, `motion` primitives & image-first `/` | [01-design-system-and-visual-overhaul.md](./01-design-system-and-visual-overhaul.md) |
| **02** | `backend/` & Prisma | Released on `main` (`v0.2.0`) | `Organization`, `OrganizationMember`, `KybDocument`, `BankAccount` & org guards | [02-organizations-and-kyb-foundation.md](./02-organizations-and-kyb-foundation.md) |
| **03** | `backend/` & `frontend/` | Released on `main` (`v0.3.0`) | Multi-angle `UploadModule`, `CatalogModule`, `/products` & MOQ scrubber | [03-visual-product-catalog-and-media-pipeline.md](./03-visual-product-catalog-and-media-pipeline.md) |
| **04** | `backend/` & `frontend/` | Released on `main` (`v0.3.0`) | Multi-line BOQ RFQs, RFQ basket, sealed tenders & Quote Comparison Matrix | [04-multi-line-rfq-and-quote-matrix.md](./04-multi-line-rfq-and-quote-matrix.md) |
| **05** | `backend/` & `frontend/` | Released on `main` (`v0.4.0`) | Purchase Orders, Milestone Escrow, Bank EFT proofs, Shipments, GRN & VAT PDFs | [05-purchase-orders-escrow-grn-and-bank-rails.md](./05-purchase-orders-escrow-grn-and-bank-rails.md) |
| **06** | `admin/` & `backend/` | Released on `main` (`v0.6.0`) | Admin KYB review, Bank deposit reconciliation, Subscriptions, 4-Eyes & launch QA | [06-admin-kyb-reconciliation-and-launch.md](./06-admin-kyb-reconciliation-and-launch.md) |

---

## Cross-Cutting Standards

* **Written Release & Branch Updates:** [CHANGELOG.md](../../CHANGELOG.md)
* **Backend & FinOps Rules:** [docs/backend/README.md](../backend/README.md)
* **Frontend Design & Code Rules:** [docs/frontend/README.md](../frontend/README.md)
* **All Feature Plans:** [docs/plans/README.md](../plans/README.md)
