-- AlterEnum
ALTER TYPE "WithdrawalMethod" ADD VALUE 'BANK_EFT';
ALTER TYPE "WithdrawalMethod" ADD VALUE 'RTGS';
ALTER TYPE "WithdrawalMethod" ADD VALUE 'CORPORATE_CHEQUE';

-- CreateEnum
CREATE TYPE "OrderPaymentMethod" AS ENUM ('SSLCOMMERZ', 'BANK_EFT_PROOF');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING_INTERNAL_APPROVAL', 'AWAITING_FUNDING', 'FUNDED', 'IN_PRODUCTION', 'DISPATCHED', 'PARTIALLY_RECEIVED', 'COMPLETED', 'DISPUTED', 'REFUNDED');
CREATE TYPE "MilestoneTrigger" AS ENUM ('ADVANCE', 'ON_DISPATCH', 'ON_GRN');
CREATE TYPE "MilestoneStatus" AS ENUM ('LOCKED', 'ELIGIBLE', 'RELEASED', 'REFUNDED');
CREATE TYPE "DepositProofStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
CREATE TYPE "GrnDecision" AS ENUM ('ACCEPTED', 'PARTIAL', 'REJECTED');

-- AlterTable
ALTER TABLE "PlatformSetting"
  ADD COLUMN "commissionTiers" JSONB,
  ADD COLUMN "sslcommerzMaxLimit" DECIMAL(12,2) NOT NULL DEFAULT 500000.00;

-- AlterTable
ALTER TABLE "Review"
  ALTER COLUMN "contractId" DROP NOT NULL,
  ADD COLUMN "purchaseOrderId" TEXT,
  ADD COLUMN "supplierOrgId" TEXT,
  ADD COLUMN "qualityRating" INTEGER,
  ADD COLUMN "deliveryRating" INTEGER,
  ADD COLUMN "communicationRating" INTEGER,
  ADD COLUMN "documentationRating" INTEGER;

-- AlterTable
ALTER TABLE "Withdrawal"
  ADD COLUMN "organizationId" TEXT,
  ADD COLUMN "bankAccountId" TEXT,
  ADD COLUMN "bankReference" TEXT;

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" TEXT NOT NULL,
    "poNumber" TEXT NOT NULL,
    "rfqId" TEXT,
    "quoteId" TEXT,
    "productId" TEXT,
    "buyerOrgId" TEXT NOT NULL,
    "supplierOrgId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "approvedByUserId" TEXT,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "vatAmount" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "shippingCost" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "platformFee" DECIMAL(12,2) NOT NULL,
    "escrowAmount" DECIMAL(12,2) NOT NULL,
    "releasedAmount" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "sslcommerzTranId" TEXT,
    "paymentMethod" "OrderPaymentMethod" NOT NULL DEFAULT 'SSLCOMMERZ',
    "status" "OrderStatus" NOT NULL DEFAULT 'AWAITING_FUNDING',
    "incoterms" "Incoterms" NOT NULL DEFAULT 'EXW',
    "deliveryCity" TEXT NOT NULL,
    "deliveryAddress" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoLineItem" (
    "id" TEXT NOT NULL,
    "poId" TEXT NOT NULL,
    "productId" TEXT,
    "itemName" TEXT NOT NULL,
    "skuOrPartNo" TEXT,
    "quantity" INTEGER NOT NULL,
    "unitOfMeasure" TEXT NOT NULL DEFAULT 'pcs',
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "taxPercent" DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    "lineTotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "PoLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoMilestone" (
    "id" TEXT NOT NULL,
    "poId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "percentage" DECIMAL(5,2) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "triggerType" "MilestoneTrigger" NOT NULL,
    "status" "MilestoneStatus" NOT NULL DEFAULT 'LOCKED',
    "releasedAt" TIMESTAMP(3),

    CONSTRAINT "PoMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EscrowDepositProof" (
    "id" TEXT NOT NULL,
    "poId" TEXT NOT NULL,
    "submittedByUserId" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "transactionRef" TEXT NOT NULL,
    "transferDate" TIMESTAMP(3) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "slipUrl" TEXT NOT NULL,
    "status" "DepositProofStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedByAdminId" TEXT,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EscrowDepositProof_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shipment" (
    "id" TEXT NOT NULL,
    "poId" TEXT NOT NULL,
    "carrierName" TEXT NOT NULL,
    "trackingNumber" TEXT NOT NULL,
    "vehicleOrWaybill" TEXT,
    "challanUrl" TEXT,
    "dispatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estimatedArrival" TIMESTAMP(3),
    "packagePhotos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Shipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GoodsReceiptNote" (
    "id" TEXT NOT NULL,
    "poId" TEXT NOT NULL,
    "shipmentId" TEXT,
    "inspectedByUserId" TEXT NOT NULL,
    "acceptedQty" INTEGER NOT NULL,
    "rejectedQty" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "inspectionPhotos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "decision" "GrnDecision" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GoodsReceiptNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "poId" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "buyerBinVat" TEXT,
    "supplierBinVat" TEXT,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "vatAmount" DECIMAL(12,2) NOT NULL,
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "pdfUrl" TEXT,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseOrder_poNumber_key" ON "PurchaseOrder"("poNumber");
CREATE UNIQUE INDEX "PurchaseOrder_quoteId_key" ON "PurchaseOrder"("quoteId");
CREATE UNIQUE INDEX "PurchaseOrder_sslcommerzTranId_key" ON "PurchaseOrder"("sslcommerzTranId");
CREATE INDEX "PurchaseOrder_buyerOrgId_status_idx" ON "PurchaseOrder"("buyerOrgId", "status");
CREATE INDEX "PurchaseOrder_supplierOrgId_status_idx" ON "PurchaseOrder"("supplierOrgId", "status");
CREATE INDEX "PurchaseOrder_status_createdAt_idx" ON "PurchaseOrder"("status", "createdAt");
CREATE INDEX "PoLineItem_poId_idx" ON "PoLineItem"("poId");
CREATE UNIQUE INDEX "PoMilestone_poId_sequence_key" ON "PoMilestone"("poId", "sequence");
CREATE INDEX "PoMilestone_poId_status_idx" ON "PoMilestone"("poId", "status");
CREATE INDEX "EscrowDepositProof_poId_status_idx" ON "EscrowDepositProof"("poId", "status");
CREATE INDEX "EscrowDepositProof_status_createdAt_idx" ON "EscrowDepositProof"("status", "createdAt");
CREATE INDEX "Shipment_poId_dispatchedAt_idx" ON "Shipment"("poId", "dispatchedAt");
CREATE INDEX "GoodsReceiptNote_poId_createdAt_idx" ON "GoodsReceiptNote"("poId", "createdAt");
CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");
CREATE INDEX "Invoice_poId_idx" ON "Invoice"("poId");
CREATE UNIQUE INDEX "Review_purchaseOrderId_reviewerId_key" ON "Review"("purchaseOrderId", "reviewerId");
CREATE INDEX "Review_purchaseOrderId_idx" ON "Review"("purchaseOrderId");
CREATE INDEX "Withdrawal_organizationId_status_idx" ON "Withdrawal"("organizationId", "status");

-- AddForeignKey
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "Rfq"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CatalogProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_buyerOrgId_fkey" FOREIGN KEY ("buyerOrgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_supplierOrgId_fkey" FOREIGN KEY ("supplierOrgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_approvedByUserId_fkey" FOREIGN KEY ("approvedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PoLineItem" ADD CONSTRAINT "PoLineItem_poId_fkey" FOREIGN KEY ("poId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PoLineItem" ADD CONSTRAINT "PoLineItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CatalogProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PoMilestone" ADD CONSTRAINT "PoMilestone_poId_fkey" FOREIGN KEY ("poId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EscrowDepositProof" ADD CONSTRAINT "EscrowDepositProof_poId_fkey" FOREIGN KEY ("poId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EscrowDepositProof" ADD CONSTRAINT "EscrowDepositProof_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_poId_fkey" FOREIGN KEY ("poId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GoodsReceiptNote" ADD CONSTRAINT "GoodsReceiptNote_poId_fkey" FOREIGN KEY ("poId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GoodsReceiptNote" ADD CONSTRAINT "GoodsReceiptNote_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GoodsReceiptNote" ADD CONSTRAINT "GoodsReceiptNote_inspectedByUserId_fkey" FOREIGN KEY ("inspectedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_poId_fkey" FOREIGN KEY ("poId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
