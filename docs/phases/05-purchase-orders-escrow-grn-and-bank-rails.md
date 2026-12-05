# Phase 5: Purchase Orders, Milestone Escrow, Shipments, GRN & Bank Rails

**Objective:** Evolve single-step `Contract` execution into full **B2B Purchase Orders (POs)** featuring internal finance sign-offs, multi-milestone escrow (SSLCommerz + Corporate Bank EFT/RTGS proof), shipment/challan tracking, **Goods Receipt Note (GRN)** photo inspection, automated VAT Invoices, corporate bank payouts, and multi-metric Vendor Scorecards.

---

## 1. What Is Now (Current State)

* **Contracts (`backend/prisma/schema.prisma`, `backend/src/contracts/`)**:
  * `Contract` has single `escrowAmount`, `platformFee`, `sslcommerzId`, `status` (`FUNDED | PENDING_APPROVAL | COMPLETED | DISPUTED | REFUNDED`).
  * `contract-lifecycle-sub.service.ts`: Only supports single `submitWork()` (`FUNDED -> PENDING_APPROVAL`) and `approveWork()` (`PENDING_APPROVAL -> COMPLETED`), crediting `User.walletBalance` directly in one lump sum.
  * **No internal approval flow, no `PoMilestone` splits, no `Shipment` / challan tracking, no `GoodsReceiptNote` (partial/rejected quantity support), no `Invoice`, and no offline Bank EFT/RTGS deposit verification.**
* **Wallet & Payouts (`backend/src/wallet/services/wallet.service.ts`)**:
  * `WithdrawalMethod` enum allows only `BKASH | NAGAD`.
  * `requestWithdrawal()` deducts from `User.walletBalance` without verified corporate `BankAccount` checks.
* **Reviews (`backend/src/reviews/`)**:
  * Single integer `rating` (1–5) + `feedback` + `counterFeedback`, recalculating `FreelancerProfile.successRate`.
* **Frontend (`frontend/app/contracts/`, `frontend/app/wallet/`, `frontend/features/contracts/`, `frontend/features/wallet/`)**:
  * Basic contract card with `Submit Work` / `Approve Work` buttons and mobile wallet withdrawal form.

---

## 2. What Will Be After Phase Complete (Target End State)

* **Database PO, Escrow, Fulfillment & Banking Models (`backend/prisma/schema.prisma`)**:
  * `PurchaseOrder` (evolving `Contract`): `id`, `poNumber` (`@unique`, e.g. `PO-2026-00142`), `rfqId?`, `quoteId?`, `productId?`, `buyerOrgId`, `supplierOrgId`, `createdByUserId`, `approvedByUserId?`, `subtotal`, `vatAmount`, `shippingCost`, `platformFee`, `escrowAmount`, `releasedAmount`, `paymentMethod` (`SSLCOMMERZ | BANK_EFT_PROOF`), `status` (`PENDING_INTERNAL_APPROVAL | AWAITING_FUNDING | FUNDED | IN_PRODUCTION | DISPATCHED | PARTIALLY_RECEIVED | COMPLETED | DISPUTED | REFUNDED`).
  * `PoLineItem`: Snapshot of ordered SKUs, quantities, unit prices, and tax at time of PO freeze.
  * `PoMilestone`: `poId`, `sequence`, `title`, `percentage`, `amount`, `triggerType` (`ADVANCE | ON_DISPATCH | ON_GRN`), `status` (`LOCKED | ELIGIBLE | RELEASED | REFUNDED`).
  * `EscrowDepositProof`: `poId`, `submittedByUserId`, `bankName`, `transactionRef`, `transferDate`, `amount`, `slipUrl`, `status` (`PENDING | VERIFIED | REJECTED`), `verifiedByAdminId?`.
  * `Shipment`: `poId`, `carrierName`, `trackingNumber`, `vehicleOrWaybill`, `challanUrl`, `dispatchedAt`, `estimatedArrival`, `packagePhotos` (`String[]`).
  * `GoodsReceiptNote` (`GRN`): `poId`, `shipmentId`, `inspectedByUserId`, `acceptedQty`, `rejectedQty`, `notes`, `inspectionPhotos` (`String[]`), `decision` (`ACCEPTED | PARTIAL | REJECTED`).
  * `Invoice`: `poId`, `invoiceNumber`, `buyerBinVat`, `supplierBinVat`, `subtotal`, `vatAmount`, `totalAmount`, `pdfUrl`, `issuedAt`.
  * Expand `Withdrawal` (`organizationId`, `bankAccountId?`, `WithdrawalMethod`: `BANK_EFT | RTGS | CORPORATE_CHEQUE | BKASH | NAGAD`, `bankReference?`).
  * Extend `PlatformSetting`: `commissionTiers` (`Json` brackets by PO value, e.g., `<=100k: 5%`, `<=1M: 3.5%`, `>1M: 2%`) + `sslcommerzMaxLimit`.
  * Extend `Review`: `qualityRating`, `deliveryRating`, `communicationRating`, `documentationRating` (double-blind reveal preserved).
* **Backend Modules (`backend/src/orders/`, `backend/src/wallet/`, `backend/src/reviews/`)**:
  * `OrdersModule` (cleanly evolving `ContractsModule` into `<120 LOC` sub-services):
    * `order-formation-sub.service.ts`: Creates PO from accepted Quote OR direct Catalog product order; enforces `OrganizationMember.approvalLimit` (routes to `PENDING_INTERNAL_APPROVAL` if exceeded); computes tiered platform fee & VAT snapshot.
    * `order-funding-sub.service.ts`: Supports instant SSLCommerz IPN OR `POST /orders/:id/deposit-proof` (Bank EFT/RTGS slip upload).
    * `order-fulfillment-sub.service.ts`: Supplier logs production start, creates `Shipment` + delivery challan + dispatch photos (`IN_PRODUCTION -> DISPATCHED`).
    * `order-grn-sub.service.ts`: Buyer submits `GoodsReceiptNote` (`POST /orders/:id/grn`) with inspection photos. Atomically releases milestone/accepted-unit net funds into `Organization.walletBalance` (`COMPLETED` or `PARTIALLY_RECEIVED` / `DISPUTED`).
    * `order-documents-sub.service.ts`: Generates downloadable PO PDF and Tax/VAT Invoice PDF (`GET /orders/:id/po-pdf`, `GET /orders/:id/invoice-pdf`).
  * `WalletModule` updates: Organization-scoped ledger (`Organization.walletBalance`), corporate `BankAccount` payouts (`BANK_EFT` / `RTGS`), and backward-compatible MFS (`BKASH` / `NAGAD`).
  * `ReviewsModule` updates: Aggregates 4 scorecard axes onto `Organization.rating` and `Organization.onTimeDeliveryRate`.
* **Frontend Workspace (`frontend/features/orders/`, `frontend/app/orders/[id]/`, `frontend/app/buyer/approvals/`)**:
  * **PO Fulfillment & GRN Console (`/orders/[id]`)**: Visual milestone rail, Escrow Funding selector (SSLCommerz vs. Corporate Bank EFT Slip Upload), Dispatch & Challan viewer, **GRN Photo Inspection & Quantity Acceptance Form**, and 1-click PO/VAT Invoice PDF download.
  * **Finance Approval Inbox (`/buyer/approvals`)**: Queue for `FINANCE_APPROVER` / `ORG_OWNER` to review and sign off high-value POs above officer limits.
  * **Corporate Wallet (`/wallet`)**: Tabular financial ledger, Bank EFT/RTGS payout selector tied to KYB-verified bank accounts, and MFS option.

---

## 3. How It Can Be Executed (Step-by-Step)

1. **Extend Prisma Schema & Migrate (`backend/prisma/schema.prisma`)**
   * Add `OrderPaymentMethod`, `OrderStatus`, `MilestoneTrigger`, `MilestoneStatus`, `GrnDecision`, `DepositProofStatus` enums and extend `WithdrawalMethod`.
   * Add `PurchaseOrder`, `PoLineItem`, `PoMilestone`, `EscrowDepositProof`, `Shipment`, `GoodsReceiptNote`, `Invoice`, and extend `Withdrawal`, `PlatformSetting`, `Review`.
   * Run `npx prisma migrate dev --name add_purchase_orders_grn_and_bank_rails`.
2. **Build `OrdersModule` Sub-Services (`backend/src/orders/`)**
   * Implement each sub-service strictly `<120 LOC`:
     * `commission-tier.util.ts` (pure bracket fee calculator)
     * `order-formation-sub.service.ts` (Catalog direct order + RFQ quote award + internal approval check)
     * `order-funding-sub.service.ts` (SSLCommerz + Bank EFT proof submission)
     * `order-fulfillment-sub.service.ts` (Shipment & challan tracking)
     * `order-grn-sub.service.ts` (Atomic Prisma `$transaction` releasing accepted-portion funds to supplier org wallet and updating `Organization.onTimeDeliveryRate`)
     * `order-pdf-sub.service.ts` (Lightweight server PDF generation via `pdfkit` for formal PO & VAT Invoice documents)
3. **Update `WalletModule` & `ReviewsModule` (`backend/src/wallet/`, `backend/src/reviews/`)**
   * Switch ledger reads/debits to `Organization.walletBalance` inside atomic `$transaction` with `walletBalance >= amount` check.
   * Require verified `bankAccountId` when `method` is `BANK_EFT` or `RTGS`.
   * Update `ReviewsService` to accept the 4 scorecard ratings and compute weighted vendor averages on double-blind reveal.
4. **Build Frontend Order, Approval, Wallet & Scorecard UI (`frontend/`)**
   * Build pure Server Component `page.tsx` orchestrators at `/orders`, `/orders/[id]`, `/buyer/approvals`, `/orders/[id]/review`, and `/wallet`.
   * Build `<120 LOC` client leaves: `PoMilestoneTimeline.tsx`, `BankTransferProofModal.tsx`, `ShipmentDispatchModal.tsx`, `GrnInspectionForm.tsx` (with multi-photo preview gallery), `VendorScorecardForm.tsx`, and `BankPayoutForm.tsx`.
   * Maintain luxury European aesthetic: hairline bordered PO tables, `tabular-nums` VAT/escrow breakdowns, and clean Obsidian/Alpine Forest status indicators.
5. **Write Financial & Lifecycle Vitest Specs (`backend/src/orders/*.spec.ts`, `backend/src/wallet/*.spec.ts`)**
   * Test: officer approval limit enforcement, tiered commission accuracy, partial GRN quantity split math (no 1-paisa rounding drift), idempotent SSLCommerz + Bank proof verification, and double-spend protection on concurrent EFT payout requests.

---

## 4. Verification & Exit Criteria

* [x] Procurement Officer creating a PO over `approvalLimit` puts PO into `PENDING_INTERNAL_APPROVAL` until Finance Approver signs off.
* [x] Buyer can fund escrow either via SSLCommerz or by uploading a Bank EFT/RTGS slip.
* [x] Supplier logs shipment & challan; Buyer inspects and submits GRN with photos, triggering atomic milestone release.
* [x] Downloadable PO PDF and Tax/VAT Invoice PDF render accurate figures, SKUs, and company BIN/VAT numbers.
* [x] Supplier withdraws `Organization.walletBalance` to a verified `BankAccount` via `BANK_EFT` / `RTGS` (or `BKASH` / `NAGAD`).
* [x] All Vitest financial unit tests (`41` files, `237` tests) and Next.js production builds pass with 0 errors.
