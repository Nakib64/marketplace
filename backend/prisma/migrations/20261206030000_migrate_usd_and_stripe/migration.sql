-- AlterEnum: Rename SSLCOMMERZ to STRIPE on OrderPaymentMethod
ALTER TYPE "OrderPaymentMethod" RENAME VALUE 'SSLCOMMERZ' TO 'STRIPE';

-- AlterTable: Rename gateway transaction ID columns & update USD defaults
ALTER TABLE "PurchaseOrder" RENAME COLUMN "sslcommerzTranId" TO "stripeSessionId";
ALTER TABLE "PurchaseOrder" ALTER COLUMN "paymentMethod" SET DEFAULT 'STRIPE';

ALTER TABLE "Contract" RENAME COLUMN "sslcommerzId" TO "stripeSessionId";

ALTER TABLE "PlatformSetting" RENAME COLUMN "sslcommerzMaxLimit" TO "stripeMaxLimit";
ALTER TABLE "PlatformSetting"
  ALTER COLUMN "platformFeePercentage" SET DEFAULT 5.0,
  ALTER COLUMN "stripeMaxLimit" SET DEFAULT 25000.00,
  ALTER COLUMN "highValuePayoutThreshold" SET DEFAULT 2500.00,
  ALTER COLUMN "escrowBankName" SET DEFAULT 'Column Bank N.A.',
  ALTER COLUMN "escrowBankBranch" SET DEFAULT 'New York Corporate Treasury, NY',
  ALTER COLUMN "escrowBankAccountName" SET DEFAULT 'Meridian Global Procurement Escrow LLC',
  ALTER COLUMN "escrowBankAccountNumber" SET DEFAULT '984012849102',
  ALTER COLUMN "escrowBankRoutingNumber" SET DEFAULT '021000021';

-- AlterEnum: Migrate WithdrawalMethod to USD / Stripe Connect / ACH / Wire Transfer
CREATE TYPE "WithdrawalMethod_new" AS ENUM ('STRIPE_CONNECT', 'ACH', 'WIRE_TRANSFER', 'CORPORATE_CHEQUE');
ALTER TABLE "Withdrawal" ALTER COLUMN "method" TYPE "WithdrawalMethod_new" USING (
  CASE "method"::text
    WHEN 'BKASH' THEN 'STRIPE_CONNECT'::"WithdrawalMethod_new"
    WHEN 'NAGAD' THEN 'ACH'::"WithdrawalMethod_new"
    WHEN 'BANK_EFT' THEN 'ACH'::"WithdrawalMethod_new"
    WHEN 'RTGS' THEN 'WIRE_TRANSFER'::"WithdrawalMethod_new"
    WHEN 'CORPORATE_CHEQUE' THEN 'CORPORATE_CHEQUE'::"WithdrawalMethod_new"
    ELSE 'WIRE_TRANSFER'::"WithdrawalMethod_new"
  END
);
DROP TYPE "WithdrawalMethod";
ALTER TYPE "WithdrawalMethod_new" RENAME TO "WithdrawalMethod";
