# Phase 2: Multi-User Organizations, Team RBAC & KYB Foundation

**Objective:** Evolve the user identity model from individual 1:1 `User` profiles (`ClientProfile` / `FreelancerProfile`) into **multi-user B2B Organizations** with internal procurement roles, spending approval thresholds, corporate bank accounts, and KYB verification.

---

## 1. What Is Now (Current State)

* **Database Models (`backend/prisma/schema.prisma`)**:
  * `Role` enum: `CLIENT | FREELANCER | ADMIN`.
  * `User` has 1:1 `clientProfile` (`companyName`, `billingDetails`, `totalJobPosts`, `totalSpent`) and `freelancerProfile` (`title`, `description`, `hourlyRate`, `skills`, `portfolioItems`, `certificates`, `educations`).
  * **No `Organization`, `OrganizationMember`, `KybDocument`, or `BankAccount` models exist.**
  * `walletBalance` lives directly on `User` (`Decimal(12, 2)`).
* **Auth & Guards (`backend/src/auth/`, `backend/src/app.module.ts`)**:
  * Global guards in `AppModule`: `RateLimitGuard` -> `CircuitBreakerGuard` -> `JwtAuthGuard` -> `RolesGuard` -> `EmailVerifiedGuard`.
  * JWT payload identifies `sub` (userId) and `role` (`CLIENT` | `FREELANCER`).
* **Users Module (`backend/src/users/`)**:
  * Controllers: `users.controller.ts`, `work-history.controller.ts`, `portfolio.controller.ts`, `certificates.controller.ts`, `education.controller.ts`, `freelancers.controller.ts`.
  * Services: `users.service.ts`, `freelancers-search.service.ts`, `portfolio.service.ts`, `certificates.service.ts`, `education.service.ts`, `work-history.service.ts`.
* **Frontend Auth & Settings (`frontend/stores/useAuthStore.ts`, `frontend/app/settings/`, `frontend/app/client/settings/`)**:
  * Stores a flat `User` object with no active `organizationId` or `orgRole` context.

---

## 2. What Will Be After Phase Complete (Target End State)

* **New Database Entities (`backend/prisma/schema.prisma`)**:
  * `Organization`: `id`, `slug`, `type` (`BUYER | SUPPLIER | BOTH`), `legalName`, `tradeName`, `tradeLicenseNo`, `tinNumber`, `binVatNumber`, `kybStatus` (`UNVERIFIED | PENDING_REVIEW | VERIFIED | REJECTED`), `kybRejectionReason`, `logoUrl`, `bannerUrl`, `factoryAddress`, `city`, `country`, `annualCapacity`, `walletBalance` (`Decimal(12,2)`), `onTimeDeliveryRate`, `rating`, `totalOrders`.
  * `OrganizationMember`: `id`, `organizationId`, `userId`, `orgRole` (`ORG_OWNER | PROCUREMENT_OFFICER | FINANCE_APPROVER | SALES_MANAGER`), `approvalLimit` (`Decimal(12,2)` nullable = unlimited), `isActive`.
  * `KybDocument`: `id`, `organizationId`, `docType` (`TRADE_LICENSE | TIN | VAT_BIN | BANK_SOLVENCY | ISO_CERT | BSTI_CERT`), `title`, `fileUrl`, `documentNumber`, `expiresAt`, `status` (`PENDING | VERIFIED | REJECTED`), `rejectionReason`, `reviewedByAdminId`.
  * `BankAccount`: `id`, `organizationId`, `bankName`, `branchName`, `accountTitle`, `accountNumber`, `routingNumber`, `isVerified`, `isDefault`.
* **New Backend Modules (`backend/src/organizations/` & `backend/src/kyb/`)**:
  * `OrganizationsModule`: Create/update organization, invite/manage team members & approval limits, switch active organization context, public supplier storefront lookup (`GET /organizations/suppliers`, `GET /organizations/suppliers/:slug`).
  * `KybModule`: Upload & manage KYB compliance documents (`POST /kyb/documents`, `GET /kyb/my-documents`, `DELETE /kyb/documents/:id`) and `KybVerifiedGuard` for gated B2B actions.
  * `OrgMemberGuard` & `OrgRolesGuard` (`@OrgRoles(...)` decorator): Reads `x-organization-id` header or user's active membership and enforces company-level permissions.
* **Extended Auth Payload (`backend/src/auth/`)**:
  * `GET /auth/me` and login responses return `memberships: [{ organizationId, orgName, orgType, orgRole, kybStatus, approvalLimit }]` while keeping legacy `role` backward-compatible during migration.
* **Frontend Organization & Team Portal (`frontend/features/organizations/`)**:
  * `/settings/organization`: Company legal profile, logo/showroom banner upload, and KYB document upload wizard.
  * `/settings/team`: Team roster, invite member modal, role assignment, and `৳` spending approval limits.
  * `/settings/bank-accounts`: Corporate bank account registration for payouts.
  * `/suppliers` & `/suppliers/[slug]`: Clean European visual supplier directory & showroom profile (KYB badges, certifications, factory photos).

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Extend Prisma Schema & Migrate (`backend/prisma/schema.prisma`)**
   * Add enums `OrgType`, `OrgRole`, `KybStatus`, `KybDocType`, `KybDocStatus`.
   * Add `Organization`, `OrganizationMember`, `KybDocument`, `BankAccount` models with compound indexes (`@@unique([organizationId, userId])`, `@@index([kybStatus, createdAt])`).
   * Add optional `organizationId` foreign keys onto `User` (active org shortcut) and prepare non-destructive data backfill script: for every existing `ClientProfile` / `FreelancerProfile`, auto-generate an `Organization` and link the user as `ORG_OWNER` preserving existing `walletBalance`.
   * Run `npx prisma migrate dev --name add_organizations_and_kyb` and `npx prisma generate`.
2. **Extend `UploadModule` for Corporate Docs (`backend/src/upload/`)**
   * Add `'kyb'` and `'organizations'` to `UploadFolder` in `uploaded-file.interface.ts` and `upload.service.ts`.
   * Add `validateDocument()` / `saveDocument()` supporting `application/pdf` alongside images (up to 15MB) for Trade Licenses, TIN, and VAT/BIN certificates.
3. **Implement `OrganizationsModule` & Guards (`backend/src/organizations/`)**
   * Split into focused `<120 LOC` sub-services:
     * `organizations.service.ts` (facade)
     * `org-membership-sub.service.ts` (invites, role updates, spending limit validation)
     * `suppliers-query-sub.service.ts` (public verified supplier search & slug storefront)
   * Create `OrgMemberGuard` + `@OrgRoles(...)` decorator + `KybVerifiedGuard`.
4. **Implement `KybModule` & `BankAccountsSubService` (`backend/src/kyb/`)**
   * Build `POST /kyb/documents` (automatically sets `Organization.kybStatus = PENDING_REVIEW` when required docs are uploaded).
   * Build bank account management (`POST /organizations/me/bank-accounts`, `PATCH .../default`), validating account title alignment with `Organization.legalName`.
5. **Update Frontend Auth Store & Build `features/organizations/` (`frontend/`)**
   * Update `useAuthStore.ts` to hold `activeOrgId` and helper selectors (`canApproveOrder(amount)`, `isKybVerified()`).
   * Build pure Server Component pages at `frontend/app/settings/organization/page.tsx`, `frontend/app/settings/team/page.tsx`, `frontend/app/settings/bank-accounts/page.tsx`, and `frontend/app/suppliers/[slug]/page.tsx` backed by `<120 LOC` client components.
6. **Write Unit & Integration Tests (`backend/src/organizations/*.spec.ts`)**
   * Test: cross-org data isolation (`403 Forbidden`), `PROCUREMENT_OFFICER` approval limit checks, KYB status transitions, and backfill migration idempotency.

---

## 4. Verification & Exit Criteria

* [x] Modular schema (`backend/prisma/schema/08-organizations-and-kyb.prisma`), PostgreSQL RLS rules ([enable-rls.sql](../../backend/prisma/sql/enable-rls.sql)), and idempotent backfill script (`backend/prisma/backfill-organizations.ts`) validate cleanly (`prisma validate` & `prisma generate`).
* [x] `OrgMemberGuard` blocks non-members from reading/mutating another company's profile, team, or bank accounts (`org-member.guard.spec.ts`).
* [x] `UploadModule` (`POST /upload/document`) + `KybModule` (`POST /kyb/documents`, authenticated `GET /kyb/documents/:id/file` with `/uploads/kyb` static access blocked) support PDF/image uploads (`<= 15MB`) cleanly (`document-upload.service.spec.ts`, `kyb.service.spec.ts`).
* [x] Baseline Prisma SQL migration (`backend/prisma/migrations/20261205000000_init_baseline/migration.sql`) and non-superuser RLS role prep (`backend/prisma/sql/create-app-role.sql`) added.
* [x] Frontend portals (`/settings/organization`, `/settings/team`, `/settings/bank-accounts`, `/suppliers`, `/suppliers/[slug]`) implemented as pure Server Component routes with luxury `<120 LOC` client views.
* [x] `npm test` (`35` files, `217` tests) and `npm run build` pass in `backend/`, and `tsc --noEmit` + `next build` pass in `frontend/`.
* [ ] Run `npx prisma db push`, `enable-rls.sql`, and `npm run prisma:backfill-orgs` against live Docker PostgreSQL and perform interactive browser QA.
