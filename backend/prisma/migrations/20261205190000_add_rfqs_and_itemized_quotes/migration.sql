-- CreateEnum
CREATE TYPE "RfqVisibility" AS ENUM ('BROADCAST', 'DIRECT_INVITE');

-- CreateEnum
CREATE TYPE "RfqStatus" AS ENUM ('DRAFT', 'OPEN', 'UNDER_REVIEW', 'AWARDED', 'CANCELED');

-- CreateEnum
CREATE TYPE "QuoteStatus" AS ENUM ('PENDING', 'SHORTLISTED', 'REVISED', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "Rfq" (
    "id" TEXT NOT NULL,
    "rfqNumber" TEXT NOT NULL,
    "buyerOrgId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT,
    "categoryId" TEXT,
    "subCategoryId" TEXT,
    "visibility" "RfqVisibility" NOT NULL DEFAULT 'BROADCAST',
    "invitedSupplierOrgIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "deliveryCity" TEXT NOT NULL,
    "deliveryAddress" TEXT NOT NULL,
    "incoterms" "Incoterms" NOT NULL DEFAULT 'EXW',
    "bidDeadline" TIMESTAMP(3) NOT NULL,
    "deliveryDeadline" TIMESTAMP(3) NOT NULL,
    "isSealedBid" BOOLEAN NOT NULL DEFAULT true,
    "preferredPaymentTerms" TEXT,
    "attachmentUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "RfqStatus" NOT NULL DEFAULT 'OPEN',
    "isFlagged" BOOLEAN NOT NULL DEFAULT false,
    "flagReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rfq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RfqLineItem" (
    "id" TEXT NOT NULL,
    "rfqId" TEXT NOT NULL,
    "productId" TEXT,
    "itemName" TEXT NOT NULL,
    "skuOrPartNo" TEXT,
    "specifications" TEXT,
    "quantity" INTEGER NOT NULL,
    "unitOfMeasure" TEXT NOT NULL DEFAULT 'pcs',
    "targetUnitPrice" DECIMAL(12,2),
    "referenceImageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RfqLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL,
    "rfqId" TEXT NOT NULL,
    "supplierOrgId" TEXT NOT NULL,
    "submittedByUserId" TEXT NOT NULL,
    "proformaNumber" TEXT NOT NULL,
    "status" "QuoteStatus" NOT NULL DEFAULT 'PENDING',
    "shippingCost" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "vatPercent" DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    "vatAmount" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "leadTimeDays" INTEGER NOT NULL,
    "validUntil" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "revisionNumber" INTEGER NOT NULL DEFAULT 1,
    "revisionReason" TEXT,
    "isFlagged" BOOLEAN NOT NULL DEFAULT false,
    "flagReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Quote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuoteLineItem" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "rfqLineItemId" TEXT NOT NULL,
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "moq" INTEGER NOT NULL DEFAULT 1,
    "lineTotal" DECIMAL(12,2) NOT NULL,
    "notes" TEXT,

    CONSTRAINT "QuoteLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RfqClarification" (
    "id" TEXT NOT NULL,
    "rfqId" TEXT NOT NULL,
    "supplierOrgId" TEXT NOT NULL,
    "askedByUserId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT,
    "answeredByUserId" TEXT,
    "answeredAt" TIMESTAMP(3),
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RfqClarification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Rfq_rfqNumber_key" ON "Rfq"("rfqNumber");
CREATE UNIQUE INDEX "Rfq_slug_key" ON "Rfq"("slug");
CREATE INDEX "Rfq_status_bidDeadline_idx" ON "Rfq"("status", "bidDeadline");
CREATE INDEX "Rfq_buyerOrgId_status_idx" ON "Rfq"("buyerOrgId", "status");
CREATE INDEX "Rfq_categoryId_status_idx" ON "Rfq"("categoryId", "status");
CREATE INDEX "RfqLineItem_rfqId_sortOrder_idx" ON "RfqLineItem"("rfqId", "sortOrder");
CREATE INDEX "RfqLineItem_productId_idx" ON "RfqLineItem"("productId");
CREATE UNIQUE INDEX "Quote_proformaNumber_key" ON "Quote"("proformaNumber");
CREATE UNIQUE INDEX "Quote_rfqId_supplierOrgId_key" ON "Quote"("rfqId", "supplierOrgId");
CREATE INDEX "Quote_rfqId_status_idx" ON "Quote"("rfqId", "status");
CREATE INDEX "Quote_supplierOrgId_status_idx" ON "Quote"("supplierOrgId", "status");
CREATE INDEX "Quote_isFlagged_idx" ON "Quote"("isFlagged");
CREATE UNIQUE INDEX "QuoteLineItem_quoteId_rfqLineItemId_key" ON "QuoteLineItem"("quoteId", "rfqLineItemId");
CREATE INDEX "QuoteLineItem_rfqLineItemId_idx" ON "QuoteLineItem"("rfqLineItemId");
CREATE INDEX "RfqClarification_rfqId_createdAt_idx" ON "RfqClarification"("rfqId", "createdAt");
CREATE INDEX "RfqClarification_supplierOrgId_idx" ON "RfqClarification"("supplierOrgId");

-- AddForeignKey
ALTER TABLE "Rfq" ADD CONSTRAINT "Rfq_buyerOrgId_fkey" FOREIGN KEY ("buyerOrgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Rfq" ADD CONSTRAINT "Rfq_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Rfq" ADD CONSTRAINT "Rfq_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Rfq" ADD CONSTRAINT "Rfq_subCategoryId_fkey" FOREIGN KEY ("subCategoryId") REFERENCES "SubCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RfqLineItem" ADD CONSTRAINT "RfqLineItem_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "Rfq"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RfqLineItem" ADD CONSTRAINT "RfqLineItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CatalogProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "Rfq"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_supplierOrgId_fkey" FOREIGN KEY ("supplierOrgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "QuoteLineItem" ADD CONSTRAINT "QuoteLineItem_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "QuoteLineItem" ADD CONSTRAINT "QuoteLineItem_rfqLineItemId_fkey" FOREIGN KEY ("rfqLineItemId") REFERENCES "RfqLineItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RfqClarification" ADD CONSTRAINT "RfqClarification_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "Rfq"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RfqClarification" ADD CONSTRAINT "RfqClarification_supplierOrgId_fkey" FOREIGN KEY ("supplierOrgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RfqClarification" ADD CONSTRAINT "RfqClarification_askedByUserId_fkey" FOREIGN KEY ("askedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RfqClarification" ADD CONSTRAINT "RfqClarification_answeredByUserId_fkey" FOREIGN KEY ("answeredByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
