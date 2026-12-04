# Admin Command Center (`admin/`)

Dedicated Next.js 16 (`next@16.4.2`) + React 19 + TanStack Query + Chart.js + Zustand back-office portal running on port `3001`. Completely isolated from the consumer storefront for staff governance, treasury monitoring, dispute arbitration, payout approvals, moderation, CMS management, and audit inspection.

---

## Directory & Route Menu

| Folder | What Happens Here | Link |
|---|---|---|
| `app/login/` | Staff sign-in & RFC 6238 TOTP 2FA verification | [app/login/](./app/login) |
| `app/dashboard/` | Executive telemetry & real-time operations overview | [app/dashboard/](./app/dashboard) |
| `app/analytics/` | Cash-flow, client, freelancer, job & proposal analytics | [app/analytics/](./app/analytics) |
| `app/payouts/` | Withdrawal approval/rejection queue & escrow disbursements | [app/payouts/](./app/payouts) |
| `app/disputes/` | Active dispute queue & `[id]` evidentiary arbitration court | [app/disputes/](./app/disputes) |
| `app/users/` | Client & freelancer directory, verifications & bans | [app/users/](./app/users) |
| `app/jobs/` | Global job monitoring & flagged listing moderation | [app/jobs/](./app/jobs) |
| `app/categories/` & `app/skills/` | Taxonomy management (main categories, subcategories, skills) | [app/categories/](./app/categories) |
| `app/cms/` | Homepage hero, metrics, testimonials, trusted brands & CTA CMS | [app/cms/](./app/cms) |
| `app/settings/` | Billing/fee config, compliance, notifications & security/circuit breakers | [app/settings/](./app/settings) |
| `app/audit/` | Searchable immutable staff mutation audit log explorer | [app/audit/](./app/audit) |
| `components/`, `lib/`, `stores/`, `types/` | Shared admin UI, cookie-aware API client & Zustand staff store | [components/](./components) |

---

## Related Documentation

* **v2 B2B Admin Feature Plans:** [docs/plans/admin/README.md](../docs/plans/admin/README.md)
* **Backend Admin Endpoints:** [docs/backend/api-reference/endpoints-catalog.md](../docs/backend/api-reference/endpoints-catalog.md)

---

## Quick Start

1. Install dependencies: `npm install`
2. Run dev server: `npm run dev` (starts on `http://localhost:3001`)
3. Production check: `npx tsc --noEmit` and `npm run build`
