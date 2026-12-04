# Backend Architecture Plans (`docs/plans/backend-architecture/`)

Defines **database modularity, security boundaries, financial atomicity, media/queue infrastructure, and post-launch enterprise resilience** for `backend/`.

---

## Feature Menu

| Feature | What Happens Here | Plan |
|---|---|---|
| **Modular Schema & Sub-Services** | Multi-file `prisma/schema/` layout, `pg.Pool` tuning & `<120 LOC` sub-services | [modular-subservice-and-schema.md](./modular-subservice-and-schema.md) |
| **Dual-Actor Auth, RBAC & RLS** | Isolated user/admin JWTs, strict `RolesGuard`, WS verification & Postgres RLS | [dual-actor-auth-and-rls.md](./dual-actor-auth-and-rls.md) |
| **Atomic Escrow Ledger & FinOps** | `Decimal(12,2)` precision, conditional `updateMany` locks & reconciliation | [atomic-escrow-ledger-finops.md](./atomic-escrow-ledger-finops.md) |
| **Media Pipeline & BullMQ Workers** | Multi-angle WebP/AVIF + `blurDataUrl`, PDF/CAD specs & DLQ background workers | [media-pipeline-and-queues.md](./media-pipeline-and-queues.md) |
| **Enterprise Resilience (Phase 2)** | Maker-Checker 4-eyes, Collusion Radar, SLA sweepers & RFC 6902 audit diffs | [enterprise-resilience-phase2.md](./enterprise-resilience-phase2.md) |

---

← Back to [All Feature Plans](../README.md)
