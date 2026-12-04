# Feature Plan: Phase 2 Enterprise Resiliency & Autonomous Risk Engine

## 1. Feature Goal
Harden high-volume post-launch operations with dual-authorization controls, automated SLA sweepers, collusion detection, tamper-evident audit chaining, and scoped read-only impersonation.

---

## 2. Feature Scope (Post-Launch Phase 2)
1. **Maker-Checker (4-Eyes) Dual Authorization (`AdminActionRequest`):**
   * High-value corporate payouts (`> ৳25,000` or configurable threshold), fee tier changes, org unbans, and arbitration overrides enter `PENDING_APPROVAL` until a second `SUPER_ADMIN` approves with TOTP 2FA (`checkerId !== makerId`).
2. **Real-Time Device Fingerprint & IP Collusion Radar (`CollusionDetectorService`):**
   * Scores IP `/24` overlaps, device fingerprints, and shared bank/MFS accounts between Buyer & Supplier organizations (`score > 65` quarantines escrow release for manual review).
3. **Automated Escrow & SLA Cron Daemons (BullMQ):**
   * Auto-release `DISPATCHED` orders after GRN inspection SLA expiration, alert on idle funded POs (`> 30d`), and run daily 00:00 UTC treasury variance checks.
4. **RFC 6902 JSON State-Diff & Cryptographic Audit Chaining:**
   * Store `before`/`after` JSON patches (`AuditLog.stateDiff`) and hash chains (`prevHash`, `entryHash = SHA256(...)`) to detect direct DB tampering.
5. **Scoped & Watermarked Read-Only Impersonation:**
   * Issue 15-minute `readOnly: true` support tokens blocking all `POST`/`PUT`/`PATCH`/`DELETE` mutations (`403 Forbidden`) with a permanent viewport support banner.

---

## 3. Acceptance Criteria
* [ ] Maker cannot self-approve their own `AdminActionRequest`.
* [ ] Impersonation tokens strictly reject every mutating HTTP verb.
* [ ] Audit chain verification detects any out-of-band row modification.
