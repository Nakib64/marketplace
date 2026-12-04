# Admin Command Center Plans (`docs/plans/admin/`)

Defines the **staff back-office operational tools, financial controls, compliance queues, and moderation workflows** across `admin/` and `backend/src/admin/`.

---

## Feature Menu

| Feature | What Happens Here | Plan |
|---|---|---|
| **Admin Auth & TOTP 2FA** | Isolated staff login, RFC 6238 TOTP 2FA, role guards & 30-min idle timeout | [admin-auth-and-totp-2fa.md](./admin-auth-and-totp-2fa.md) |
| **Executive Telemetry & Treasury** | B2B GMV, active PO escrow TVL, payout liabilities & ledger reconciliation | [executive-telemetry-and-treasury.md](./executive-telemetry-and-treasury.md) |
| **KYB & Organization Governance** | Split-screen KYB document inspection, bank verification & org suspensions | [kyb-and-organization-governance.md](./kyb-and-organization-governance.md) |
| **Bank Escrow & Corporate Payouts** | Bank EFT/RTGS deposit slip approval & corporate/MFS payout dispatch | [bank-escrow-and-corporate-payouts.md](./bank-escrow-and-corporate-payouts.md) |
| **Dispute Arbitration Court** | GRN photo & challan dossiers, force refunds/releases & proportional splits | [dispute-arbitration-court.md](./dispute-arbitration-court.md) |
| **Catalog, RFQ & Circumvention Mod** | SKU moderation, pre-award circumvention alerts & B2B taxonomy/CMS | [catalog-rfq-and-circumvention-mod.md](./catalog-rfq-and-circumvention-mod.md) |
| **Settings, Kill Switches & Audit** | Progressive fee tiers, Redis kill switches, audit explorer & 4-eyes queue | [settings-circuit-breakers-and-audit.md](./settings-circuit-breakers-and-audit.md) |

---

← Back to [All Feature Plans](../README.md)
