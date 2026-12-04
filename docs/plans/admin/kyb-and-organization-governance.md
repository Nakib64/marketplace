# Feature Plan: KYB Verification & Organization Governance

## 1. Feature Goal
Give compliance staff a dedicated **KYB Verification Console** and **Organization Directory** to inspect corporate documents, verify bank accounts, and suspend abusive entities.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/users/`, `backend/src/admin/users/`):**
  * Lists individual `CLIENT` and `FREELANCER` users, manual email verification, ban/unban modals, and impersonation tokens.
* **Target v2 (`admin/app/users/organizations/`, `admin/app/users/kyb/`, `backend/src/admin/kyb/`):**
  * **KYB Split-Screen Queue (`GET /admin/kyb/queue`):** View Trade License, e-TIN, VAT/BIN Certificate, and ISO/BSTI files side-by-side against entered legal details.
  * **Approve / Reject (`PATCH /admin/kyb/:orgId/verify`):** Grant `VERIFIED` status or reject specific documents with structured audit-logged reasons.
  * **Bank Account Verification (`PATCH /admin/bank-accounts/:id/verify`):** Confirm corporate bank account title aligns with KYB legal entity name.
  * **Organization Governance:** Inspect multi-user org rosters, total B2B PO spend/volume, and ban/suspend compromised companies (terminating member org access immediately).

---

## 3. Acceptance Criteria
* [ ] Unverified organizations cannot list catalog products, submit quotes, or request payouts.
* [ ] Every KYB approval/rejection and org ban logs an immutable `AuditLog` entry.
* [ ] Legacy `/users/clients` and `/users/freelancers` routes transition cleanly to `/users/organizations` & `/users/kyb`.
