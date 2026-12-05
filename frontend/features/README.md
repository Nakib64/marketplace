# Frontend Feature Slices (`frontend/features/`)

Each subdirectory isolates one business domain with strict layer separation (`api/`, `hooks/`, `schemas/`, `types/`, `components/`, `data/`).

---

## Active Feature Slices Menu

| Slice | Domain Responsibility | Folder |
|---|---|---|
| `auth/` | Registration, login, email verification & password recovery | [auth/](./auth) |
| `home/` | Public homepage hero, category grid, metrics, testimonials & CTAs | [home/](./home) |
| `jobs/` | Job search, filter sidebar, details & multi-step job posting wizard | [jobs/](./jobs) |
| `talent/` | Freelancer directory, search filters, public dossier & reviews | [talent/](./talent) |
| `client/` | Client workspace dashboard & job management views | [client/](./client) |
| `freelancer/` | Freelancer dashboard, profile editor, portfolio & credentials | [freelancer/](./freelancer) |
| `proposals/` | Proposal submission, client candidate review & acceptance | [proposals/](./proposals) |
| `contracts/` | Contract details, work submission, approval & milestone actions | [contracts/](./contracts) |
| `disputes/` | Dispute filing & arbitration status views | [disputes/](./disputes) |
| `messages/` | Real-time Socket.io conversations & file attachments | [messages/](./messages) |
| `wallet/` | Available balance, Stripe Connect / ACH / Wire payout requests & history | [wallet/](./wallet) |
| `transactions/` | Financial ledger & payment activity feed | [transactions/](./transactions) |

For file-size ceilings (`<120 LOC`) and Server/Client leaf conventions, see [docs/frontend/work-patterns.md](../../docs/frontend/work-patterns.md).
