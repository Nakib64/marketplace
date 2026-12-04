# Feature Plan: Dedicated Admin Authentication & TOTP 2FA

## 1. Feature Goal
Keep internal staff authentication cryptographically isolated from customer sessions with mandatory RFC 6238 TOTP two-factor verification and strict role access control.

---

## 2. Baseline vs. Target Behavior
* **Current State (`admin/app/login/`, `backend/src/admin/auth/`):**
  * Dedicated `Admin` model (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`, `SUPPORT`), isolated `JWT_ADMIN_ACCESS_SECRET` / `JWT_ADMIN_REFRESH_SECRET` cookies (`admin_access_token`, `admin_refresh_token`), SHA-256 Redis session storage, and TOTP 2FA (`Admin2FaSubService`).
  * `RolesGuard` enforces strict separation so `MODERATOR` and `SUPPORT` cannot enter `ADMIN`-only financial/settings endpoints.
* **v2 Hardening Additions:**
  * Enforce automatic 30-minute idle session timeout in `admin/` AppShell.
  * Require TOTP re-verification on Phase 2 high-value Checker approvals and kill-switch toggles.
  * Optional Phase 2 IP geofencing (`Cf-Access-Jwt-Assertion`) / WebAuthn hardware keys.

---

## 3. Acceptance Criteria
* [x] Customer tokens and cookies rejected on `/admin/*` endpoints (`JwtStrategy`).
* [x] 2FA pre-auth token expires in 5 minutes before issuing full admin cookies.
* [ ] Admin UI forces 30-minute idle logout and displays active staff role badge.
