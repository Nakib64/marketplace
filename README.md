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

1. **Prerequisites:** Node.js `v24+` (or `v20+`), PostgreSQL, and Redis (optional in dev; falls back to memory).
2. **Backend:** See [backend/README.md](./backend/README.md#quick-start) (`cd backend`, Prisma generate/push, `npm run start:dev`).
3. **Consumer App:** See [frontend/README.md](./frontend/README.md#quick-start) (`cd frontend`, `npm run dev` on `:3000`).
4. **Admin Console:** See [admin/README.md](./admin/README.md#quick-start) (`cd admin`, `npm run dev` on `:3001`).

---

## Quick Start (Docker Compose)

All 5 services (`postgres`, `redis`, `backend`, `frontend`, `admin`) are orchestrated in [`compose.yaml`](./compose.yaml) with multi-stage `node:24-alpine` images, healthchecks, and persistent volumes (`pgdata`, `redisdata`, `uploads`):

1. Ensure `backend/.env` exists (e.g., copy from [`backend/.env.example`](./backend/.env.example)).
2. Build and start the full stack:
   ```powershell
   docker compose up -d --build
   ```
3. Initialize database tables & Row-Level Security on first boot:
   ```powershell
   docker compose exec backend npx prisma db push
   Get-Content .\backend\prisma\sql\enable-rls.sql | docker compose exec -T postgres psql -U postgres -d marketplace_db
   ```
4. Exposed local ports:
   * **Frontend:** `http://localhost:3000`
   * **Admin:** `http://localhost:3001`
   * **Backend API & Health:** `http://localhost:5000` / `http://localhost:5000/health`
   * **PostgreSQL / Redis:** `localhost:5433` (maps to container `5432`) / `localhost:6379`

---

## Documentation Shortcuts

* **What the docs cover & how to navigate:** [docs/README.md](./docs/README.md)
* **B2B transformation feature plans:** [docs/plans/README.md](./docs/plans/README.md)
* **Step-by-step phase execution playbooks:** [docs/phases/README.md](./docs/phases/README.md)
* **Release & branch changelog:** [CHANGELOG.md](./CHANGELOG.md)
