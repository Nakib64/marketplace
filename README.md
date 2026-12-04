# Marketplace Platform — Monorepo

Full-stack marketplace platform engineered with **Next.js 16**, **NestJS 12**, **PostgreSQL (Prisma)**, **Redis**, and **Socket.io**. The currently running v1 core powers an escrow-protected freelance marketplace and is actively transitioning into an **image-first, product-based B2B Procurement Marketplace** built to European minimalist luxury standards.

---

## Workspace Menu

| Directory | Purpose | Entry Guide |
|---|---|---|
| [`frontend/`](./frontend) | Consumer marketplace web app (Next.js 16, Port `3000`) | [frontend/README.md](./frontend/README.md) |
| [`admin/`](./admin) | Isolated staff back-office command center (Next.js 16, Port `3001`) | [admin/README.md](./admin/README.md) |
| [`backend/`](./backend) | NestJS 12 REST + WebSocket API, Prisma schema & BullMQ workers | [backend/README.md](./backend/README.md) |
| [`docs/`](./docs) | Central documentation hub, feature plans, phase playbooks & specs | [docs/README.md](./docs/README.md) |

---

## Quick Start (Local Development)

1. **Prerequisites:** Node.js `v20+`, PostgreSQL, and Redis (optional in dev; falls back to memory).
2. **Backend:** See [backend/README.md](./backend/README.md#quick-start) (`cd backend`, Prisma generate/push, `npm run start:dev`).
3. **Consumer App:** See [frontend/README.md](./frontend/README.md#quick-start) (`cd frontend`, `npm run dev` on `:3000`).
4. **Admin Console:** See [admin/README.md](./admin/README.md#quick-start) (`cd admin`, `npm run dev` on `:3001`).

---

## Documentation Shortcuts

* **What the docs cover & how to navigate:** [docs/README.md](./docs/README.md)
* **B2B transformation feature plans:** [docs/plans/README.md](./docs/plans/README.md)
* **Step-by-step phase execution playbooks:** [docs/phases/README.md](./docs/phases/README.md)
* **Release & branch changelog:** [CHANGELOG.md](./CHANGELOG.md)
