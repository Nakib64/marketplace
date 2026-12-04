# Feature Plan: Media Storage Pipeline, BullMQ Queues & B2B Anti-Circumvention

## 1. Feature Goal
Upgrade image/document uploads for high-resolution studio product catalogs & KYB specs while keeping background moderation and notifications asynchronous via Redis/BullMQ.

---

## 2. Baseline vs. Target State
* **Current v1:**
  * `UploadService` writes single images (10MB max) to local disk (`uploads/portfolio`, `certificates`, `avatars`, `chat`, `media`).
  * `QueuesModule` runs `ProposalQueueProcessor` and `MessageQueueProcessor` with Dead-Letter Queues (3 retries) + `AntiCircumventionService` regex scans.
* **Target v2:**
  * **Storage Abstraction (`UploadModule`):** `StorageDriver` supporting local disk (dev) and S3/R2-compatible CDN (prod); multi-angle product image batch upload (`800w` thumbnail, `1600w` zoom master, WebP/AVIF + `blurDataUrl`) plus PDF/CAD validation for KYB docs, BOQ specs, challans, and VAT invoices.
  * **Tuned BullMQ Workers:** Evolve `ProposalQueueProcessor` -> `QuoteModerationProcessor` (pre-PO circumvention + collusive duplicate bid detection; allow verified org contact details post-PO award) and add async PDF generation / offline PO alert jobs.

---

## 3. Acceptance Criteria
* [ ] Product uploads generate optimized thumbnails + `blurDataUrl` without blocking API threads.
* [ ] KYB and BOQ spec PDFs validate MIME magic bytes and size caps cleanly.
* [ ] Failed background jobs route safely to BullMQ Dead-Letter Queues.
