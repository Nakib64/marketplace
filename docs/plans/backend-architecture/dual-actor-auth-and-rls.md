# Feature Plan: Dual-Actor Auth Isolation, Strict RBAC & PostgreSQL RLS

## 1. Feature Goal
Enforce defense-in-depth identity and row-level isolation across HTTP routes, Socket.io rooms, and PostgreSQL tables.

---

## 2. Implemented & Target State
* **Dual-Actor Token & Guard Isolation (Implemented):**
  * Customer (`User`) and staff (`Admin`) JWTs sign/verify using `JWT_ACCESS_SECRET` vs. `JWT_ADMIN_ACCESS_SECRET` via `JwtStrategy.secretOrKeyProvider`.
  * `RolesGuard` enforces strict staff roles (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`, `SUPPORT`) and rejects legacy customer `Role.ADMIN` tokens from staff routes.
  * `ChatGateway` verifies conversation membership on `join_conversation` & `typing`, checks `isBanned`/`isActive`, and enforces WS origin allowlists.
* **PostgreSQL Native Row-Level Security (`backend/prisma/sql/enable-rls.sql`):**
  * Prepared `ENABLE ROW LEVEL SECURITY` / `FORCE ROW LEVEL SECURITY` policies plus `PrismaService.runWithRlsContext()` (`app.current_user_id`, `app.is_admin`).
* **v2 B2B Expansion:**
  * Add `OrgMemberGuard`, `@OrgRoles(...)`, `KybVerifiedGuard`, and extend `enable-rls.sql` + `runWithRlsContext()` with `app.current_org_id` policies for multi-user organizations.

---

## 3. Acceptance Criteria
* [x] Non-participants blocked from Socket.io room joins and typing events (`ws-guard.spec.ts`).
* [x] `MODERATOR` / `SUPPORT` blocked from `ADMIN`-only routes; customer tokens blocked from `/admin*`.
* [ ] Organization-scoped RLS policies deployed under non-superuser PostgreSQL runtime role (`marketplace_app`).
