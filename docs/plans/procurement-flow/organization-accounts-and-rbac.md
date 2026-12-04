# Feature Plan: Multi-User Organization Accounts & Internal RBAC

## 1. Feature Goal
Upgrade accounts from single-user `ClientProfile` / `FreelancerProfile` records into **multi-user company `Organization` entities** with internal roles and PO spending thresholds.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** 1:1 `User` -> `ClientProfile` / `FreelancerProfile`. One login equals one account.
* **Target v2:** Multiple employees belong to one `Organization` (`BUYER | SUPPLIER | BOTH`) via `OrganizationMember`:
  * `ORG_OWNER`: Full administrative, KYB, billing, and team control.
  * `PROCUREMENT_OFFICER`: Can create RFQs and draft POs up to their `approvalLimit`.
  * `FINANCE_APPROVER`: Reviews and approves POs exceeding an officer's `approvalLimit`.
  * `SALES_MANAGER`: Manages supplier catalog SKUs, quotes, and shipments.

---

## 3. Data, API & UI Surface
* **Prisma Models:** `Organization`, `OrganizationMember`, `BankAccount`.
* **Guards:** `OrgMemberGuard`, `@OrgRoles(...)`, `KybVerifiedGuard`.
* **Key Endpoints:** `POST /organizations`, `POST /organizations/me/members/invite`, `PATCH /organizations/me/members/:id`, `GET /organizations/suppliers/:slug`.
* **Frontend Routes:** `/settings/organization`, `/settings/team`, `/settings/bank-accounts`, `/buyer/approvals`.

---

## 4. Acceptance Criteria
* [ ] Cross-organization reads/writes fail strictly with `403 Forbidden`.
* [ ] Officer PO awards above `approvalLimit` route to `PENDING_INTERNAL_APPROVAL`.
* [ ] Existing v1 users backfill cleanly into default single-member organizations.
