# Backend API & Data Engine (`backend/`)

NestJS 12 REST and Socket.io backend powered by **PostgreSQL**, **Prisma 7** (multi-file schema), **Redis**, and **BullMQ**. Handles authentication, profiles, jobs, bidding, real-time workroom chat, SSLCommerz escrow, wallet payouts, moderation queues, and admin operations.

---

## Codebase Menu

| Folder | What Happens Here | Link |
|---|---|---|
| `prisma/schema/` | Modular domain `.prisma` schemas (`00-base` through `07-cms-and-audit`) | [prisma/schema/](./prisma/schema) |
| `prisma/sql/` | PostgreSQL Row-Level Security policy script (`enable-rls.sql`) | [prisma/sql/](./prisma/sql) |
| `src/auth/` & `src/users/` | Dual-actor JWT/RBAC guards, user profiles, portfolios & work history | [src/auth/](./src/auth) |
| `src/jobs/`, `src/proposals/`, `src/categories/` | Job discovery, bidding rules & category/skill taxonomy | [src/jobs/](./src/jobs) |
| `src/contracts/`, `src/wallet/`, `src/reviews/` | Escrow lock/release, SSLCommerz IPN, payouts & double-blind reviews | [src/contracts/](./src/contracts) |
| `src/chat/`, `src/upload/`, `src/queues/`, `src/redis/`, `src/mail/` | `/chat` Socket.io gateway, file uploads, BullMQ workers, circuit breakers & SMTP | [src/chat/](./src/chat) |
| `src/admin/` & `src/cms/` | Staff 2FA auth, treasury analytics, disputes, moderation, audit & CMS | [src/admin/](./src/admin) |

---

## Deep Technical Specs (in `docs/`)

* **Architecture, Domains, API Reference & SRE Runbooks:** [docs/backend/README.md](../docs/backend/README.md)
* **v2 B2B Backend Feature Plans:** [docs/plans/backend-architecture/README.md](../docs/plans/backend-architecture/README.md)

---

## Quick Start

1. Configure `.env` (`DATABASE_URL`, `REDIS_HOST`/`REDIS_PORT`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ADMIN_ACCESS_SECRET`, `JWT_ADMIN_REFRESH_SECRET`, `SSLCOMMERZ_*`, `CORS_ORIGINS`).
2. Install & sync Prisma:
   ```bash
   npm install
   npx prisma validate
   npx prisma generate
   npx prisma db push
   npm run prisma:seed
   ```
3. Run server & checks:
   * `npm run start:dev` — Watch mode (health check at `/health`)
   * `npm test` — Vitest unit suite
   * `npm run build` — Prisma generate + NestJS production build
