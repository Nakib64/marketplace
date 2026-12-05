-- AlterTable
ALTER TABLE "PlatformSetting"
ADD COLUMN "milestoneAdvancePercent" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN "milestoneDispatchPercent" INTEGER NOT NULL DEFAULT 40,
ADD COLUMN "milestoneGrnPercent" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN "highValuePayoutThreshold" DECIMAL(12,2) NOT NULL DEFAULT 25000.00,
ADD COLUMN "escrowBankName" TEXT NOT NULL DEFAULT 'BRAC Bank PLC',
ADD COLUMN "escrowBankBranch" TEXT NOT NULL DEFAULT 'Gulshan Corporate Branch, Dhaka',
ADD COLUMN "escrowBankAccountName" TEXT NOT NULL DEFAULT 'Meridian Procurement Escrow Trust',
ADD COLUMN "escrowBankAccountNumber" TEXT NOT NULL DEFAULT '2051200489101',
ADD COLUMN "escrowBankRoutingNumber" TEXT NOT NULL DEFAULT '060261729',
ADD COLUMN "requireKybBeforePayout" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "disputeWindowDays" INTEGER NOT NULL DEFAULT 14;
