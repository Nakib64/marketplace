# Feature Plan: Multi-File Prisma Schema, Connection Pooling & Sub-Service Architecture

## 1. Feature Goal
Keep the NestJS backend and PostgreSQL data layer cleanly modularized so adding B2B procurement entities never creates monolithic schema files or bloated service classes.

---

## 2. Implemented & Target State
* **Multi-File Prisma Schema (Implemented in `backend/prisma/schema/`):**
  * `00-base.prisma` through `07-cms-and-audit.prisma` configured via `backend/prisma.config.ts`.
  * **v2 B2B Expansion:** Add `08-organizations-kyb.prisma`, `09-catalog.prisma`, `10-rfqs-and-quotes.prisma`, and `11-orders-grn.prisma` cleanly alongside existing files, backed by tracked `prisma migrate` history.
* **Connection Pooling (Implemented in `backend/src/prisma/prisma.service.ts`):**
  * Explicit `pg.Pool` (`max: 20`, idle timeout `30s`, connect timeout `5s`) passed to `PrismaPg`.
* **Sub-Service Modularity Standard:**
  * Complex domains use lean coordinator facades delegating to focused sub-services under `~120 LOC` (e.g. `CatalogQuerySubService`, `OrderGrnSubService`, `QuotesComparisonSubService`).

---

## 3. Acceptance Criteria
* [x] Monolithic `schema.prisma` split into domain files and validated with `prisma validate`.
* [x] `PrismaService` closes `pg.Pool` cleanly on module shutdown.
* [ ] All new v2 B2B modules maintain `<120 LOC` per sub-service and use tracked `prisma migrate` SQL migrations.
