# Backend Technical Documentation (`docs/backend/`)

Technical specifications, domain workflows, API contracts, SRE operational playbooks, and historical build logs for the implemented **NestJS 12 + PostgreSQL (Prisma 7) + Redis + BullMQ** backend (`backend/`).

> For upcoming v2 B2B Procurement server plans (Organizations, KYB, Catalog, RFQs, PO/GRN & Bank Rails), see [docs/plans/backend-architecture/README.md](../plans/backend-architecture/README.md).

---

## Section Menu

### 1. System Architecture (`architecture/`)
| Document | What It Covers | Link |
|---|---|---|
| System Design | Sub-service modularity (`<120 LOC`), global guard & interceptor pipeline | [system-design.md](./architecture/system-design.md) |
| Data Topology | Relational ER topology, compound indexes & `Decimal(12,2)` precision | [data-topology.md](./architecture/data-topology.md) |
| SQL Diagrams | Table relationships and cascade rules | [sql-diagrams.md](./architecture/sql-diagrams.md) |

### 2. Core Domains (`domains/`)
| Document | What It Covers | Link |
|---|---|---|
| Auth & Staff RBAC | Customer vs. Admin JWT isolation, RFC 6238 TOTP 2FA & rate limiting | [auth-and-rbac.md](./domains/auth-and-rbac.md) |
| Escrow & FinOps | 7-step escrow lifecycle, SSLCommerz IPN & bKash/Nagad payouts | [escrow-and-finops.md](./domains/escrow-and-finops.md) |
| Proposals & Chat | Bidding constraints, pre-hire interviews & Socket.io workrooms | [proposals-and-chat.md](./domains/proposals-and-chat.md) |
| Disputes & Moderation | Arbitration dossiers, split verdicts & anti-circumvention regex | [disputes-and-moderation.md](./domains/disputes-and-moderation.md) |

### 3. API Contracts (`api-reference/`)
| Document | What It Covers | Link |
|---|---|---|
| Endpoints Catalog | Complete REST route table, HTTP verbs, auth guards & roles | [endpoints-catalog.md](./api-reference/endpoints-catalog.md) |
| Request/Response Schemas | Production JSON payload examples across core endpoints | [request-response-schemas.md](./api-reference/request-response-schemas.md) |
| Error Code Dictionary | Standardized `ERR_*` error envelopes and status mappings | [error-code-dictionary.md](./api-reference/error-code-dictionary.md) |

### 4. Operations & SRE (`operations/`)
| Document | What It Covers | Link |
|---|---|---|
| SRE Runbooks | Incident playbooks for gateway outages, payout drains & BullMQ DLQs | [sre-runbooks.md](./operations/sre-runbooks.md) |
| Circuit Breakers | Redis kill switches (`KILL_SWITCH_PAYOUTS`, `KILL_SWITCH_ESCROW`, `MAINTENANCE_MODE`) | [emergency-circuit-breakers.md](./operations/emergency-circuit-breakers.md) |
| Environment Matrix | Secrets configuration, security tiers & rotation cadences | [environment-matrix.md](./operations/environment-matrix.md) |

### 5. Historical v1 Build Reports (`phase-history/`)
| Phase | Report | Link |
|---|---|---|
| 01 | Database Design | [01-database-design.md](./phase-history/01-database-design.md) |
| 02 | Authentication & Authorization | [02-authentication-authorization.md](./phase-history/02-authentication-authorization.md) |
| 03 | User Profiles & Portfolios | [03-user-profiles-management.md](./phase-history/03-user-profiles-management.md) |
| 04 | Jobs & Taxonomy | [04-jobs-management.md](./phase-history/04-jobs-management.md) |
| 05 | Proposals & Bidding | [05-proposals-bidding.md](./phase-history/05-proposals-bidding.md) |
| 06 | Escrow Contracts & Payments | [06-escrow-contracts-payments.md](./phase-history/06-escrow-contracts-payments.md) |
| 07 | Double-Blind Reviews & Ratings | [07-reviews-ratings-system.md](./phase-history/07-reviews-ratings-system.md) |
| 08 | Wallet & Local Payouts | [08-wallet-local-payouts.md](./phase-history/08-wallet-local-payouts.md) |
| 09 | Admin Analytics & Ledger | [09-admin-analytics-ledger.md](./phase-history/09-admin-analytics-ledger.md) |
| 10 | Admin Disputes & Arbitration | [10-admin-disputes-arbitration.md](./phase-history/10-admin-disputes-arbitration.md) |
| 11 | Admin Users Moderation | [11-admin-users-moderation.md](./phase-history/11-admin-users-moderation.md) |
| 12 | Admin Audit Logs | [12-admin-audit-logs.md](./phase-history/12-admin-audit-logs.md) |
| 13 | Admin Content Moderation | [13-admin-content-moderation.md](./phase-history/13-admin-content-moderation.md) |
| 14 | Real-Time Chat Messenger | [14-realtime-chat-messenger.md](./phase-history/14-realtime-chat-messenger.md) |
