-- PostgreSQL Row-Level Security (RLS) Policy Script
-- Apply via psql once connected as database owner/superuser, and configure the
-- runtime application DATABASE_URL to use a NON-SUPERUSER role (e.g. marketplace_app)
-- combined with PrismaService.runWithRlsContext().

-- Helper expression notes:
--   nullif(current_setting('app.current_user_id', true), '') -> active user UUID
--   current_setting('app.is_admin', true) = 'true'           -> staff back-office session

-- 1. Enable & Force RLS on sensitive user/financial/messaging tables
ALTER TABLE "Admin" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Admin" FORCE ROW LEVEL SECURITY;

ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" FORCE ROW LEVEL SECURITY;

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" FORCE ROW LEVEL SECURITY;

ALTER TABLE "ClientProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClientProfile" FORCE ROW LEVEL SECURITY;

ALTER TABLE "FreelancerProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FreelancerProfile" FORCE ROW LEVEL SECURITY;

ALTER TABLE "WorkHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WorkHistory" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Job" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Job" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Proposal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Proposal" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Contract" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Contract" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Withdrawal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Withdrawal" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Refund" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Refund" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Conversation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Conversation" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Message" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Message" FORCE ROW LEVEL SECURITY;

ALTER TABLE "MessageAttachment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MessageAttachment" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Organization" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Organization" FORCE ROW LEVEL SECURITY;

ALTER TABLE "OrganizationMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrganizationMember" FORCE ROW LEVEL SECURITY;

ALTER TABLE "KybDocument" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "KybDocument" FORCE ROW LEVEL SECURITY;

ALTER TABLE "BankAccount" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BankAccount" FORCE ROW LEVEL SECURITY;

ALTER TABLE "CatalogProduct" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CatalogProduct" FORCE ROW LEVEL SECURITY;

ALTER TABLE "ProductImage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductImage" FORCE ROW LEVEL SECURITY;

ALTER TABLE "PriceTier" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PriceTier" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Rfq" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Rfq" FORCE ROW LEVEL SECURITY;

ALTER TABLE "RfqLineItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RfqLineItem" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Quote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Quote" FORCE ROW LEVEL SECURITY;

ALTER TABLE "QuoteLineItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuoteLineItem" FORCE ROW LEVEL SECURITY;

ALTER TABLE "RfqClarification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RfqClarification" FORCE ROW LEVEL SECURITY;

-- 2. Admin & AuditLog (Staff-only)
DROP POLICY IF EXISTS admin_staff_only ON "Admin";
CREATE POLICY admin_staff_only ON "Admin"
  USING (current_setting('app.is_admin', true) = 'true');

DROP POLICY IF EXISTS audit_log_staff_only ON "AuditLog";
CREATE POLICY audit_log_staff_only ON "AuditLog"
  USING (current_setting('app.is_admin', true) = 'true');

-- 3. User Account (Self or Staff)
DROP POLICY IF EXISTS user_self_or_admin ON "User";
CREATE POLICY user_self_or_admin ON "User"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR id = nullif(current_setting('app.current_user_id', true), '')
  );

-- 4. Profiles & WorkHistory (Public read for discovery, owner/admin write)
DROP POLICY IF EXISTS client_profile_read ON "ClientProfile";
CREATE POLICY client_profile_read ON "ClientProfile" FOR SELECT USING (true);
DROP POLICY IF EXISTS client_profile_write ON "ClientProfile";
CREATE POLICY client_profile_write ON "ClientProfile" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "userId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS freelancer_profile_read ON "FreelancerProfile";
CREATE POLICY freelancer_profile_read ON "FreelancerProfile" FOR SELECT USING (true);
DROP POLICY IF EXISTS freelancer_profile_write ON "FreelancerProfile";
CREATE POLICY freelancer_profile_write ON "FreelancerProfile" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "userId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS work_history_read ON "WorkHistory";
CREATE POLICY work_history_read ON "WorkHistory" FOR SELECT USING (true);
DROP POLICY IF EXISTS work_history_write ON "WorkHistory";
CREATE POLICY work_history_write ON "WorkHistory" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "userId" = nullif(current_setting('app.current_user_id', true), '')
  );

-- 5. Jobs & Proposals
DROP POLICY IF EXISTS job_public_read ON "Job";
CREATE POLICY job_public_read ON "Job" FOR SELECT
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR status = 'OPEN'
    OR "clientId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS job_owner_write ON "Job";
CREATE POLICY job_owner_write ON "Job" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "clientId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS proposal_participant_access ON "Proposal";
CREATE POLICY proposal_participant_access ON "Proposal"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "freelancerId" = nullif(current_setting('app.current_user_id', true), '')
    OR EXISTS (
      SELECT 1 FROM "Job" j
      WHERE j.id = "Proposal"."jobId"
        AND j."clientId" = nullif(current_setting('app.current_user_id', true), '')
    )
  );

-- 6. Contracts, Withdrawals & Refunds (Participants or Staff only)
DROP POLICY IF EXISTS contract_participant_access ON "Contract";
CREATE POLICY contract_participant_access ON "Contract"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "clientId" = nullif(current_setting('app.current_user_id', true), '')
    OR "freelancerId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS withdrawal_owner_access ON "Withdrawal";
CREATE POLICY withdrawal_owner_access ON "Withdrawal"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "freelancerId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS refund_owner_access ON "Refund";
CREATE POLICY refund_owner_access ON "Refund"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "clientId" = nullif(current_setting('app.current_user_id', true), '')
  );

-- 7. Reviews (Published visible publicly; hidden visible only to participants/admin)
DROP POLICY IF EXISTS review_visibility ON "Review";
CREATE POLICY review_visibility ON "Review" FOR SELECT
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR status = 'PUBLISHED'
    OR "reviewerId" = nullif(current_setting('app.current_user_id', true), '')
    OR "revieweeId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS review_author_write ON "Review";
CREATE POLICY review_author_write ON "Review" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "reviewerId" = nullif(current_setting('app.current_user_id', true), '')
  );

-- 8. Conversations, Messages & Attachments (Strict participants or Staff)
DROP POLICY IF EXISTS conversation_participant_access ON "Conversation";
CREATE POLICY conversation_participant_access ON "Conversation"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "clientId" = nullif(current_setting('app.current_user_id', true), '')
    OR "freelancerId" = nullif(current_setting('app.current_user_id', true), '')
  );

DROP POLICY IF EXISTS message_participant_access ON "Message";
CREATE POLICY message_participant_access ON "Message"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "Conversation" c
      WHERE c.id = "Message"."conversationId"
        AND (
          c."clientId" = nullif(current_setting('app.current_user_id', true), '')
          OR c."freelancerId" = nullif(current_setting('app.current_user_id', true), '')
        )
    )
  );

-- 9. B2B Organizations, Team Membership, KYB & Bank Accounts
DROP POLICY IF EXISTS organization_public_read ON "Organization";
CREATE POLICY organization_public_read ON "Organization" FOR SELECT USING (true);

DROP POLICY IF EXISTS organization_member_write ON "Organization";
CREATE POLICY organization_member_write ON "Organization" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "Organization".id
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS org_member_access ON "OrganizationMember";
CREATE POLICY org_member_access ON "OrganizationMember"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "userId" = nullif(current_setting('app.current_user_id', true), '')
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" self
      WHERE self."organizationId" = "OrganizationMember"."organizationId"
        AND self."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND self."isActive" = true
    )
  );

DROP POLICY IF EXISTS kyb_doc_member_access ON "KybDocument";
CREATE POLICY kyb_doc_member_access ON "KybDocument"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "KybDocument"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS bank_account_member_access ON "BankAccount";
CREATE POLICY bank_account_member_access ON "BankAccount"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "BankAccount"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- 10. Visual Product Catalog, Images & Bulk Price Tiers
DROP POLICY IF EXISTS catalog_product_public_read ON "CatalogProduct";
CREATE POLICY catalog_product_public_read ON "CatalogProduct" FOR SELECT
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "isActive" = true
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "CatalogProduct"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS catalog_product_org_write ON "CatalogProduct";
CREATE POLICY catalog_product_org_write ON "CatalogProduct" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "CatalogProduct"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS product_image_public_read ON "ProductImage";
CREATE POLICY product_image_public_read ON "ProductImage" FOR SELECT USING (true);

DROP POLICY IF EXISTS product_image_org_write ON "ProductImage";
CREATE POLICY product_image_org_write ON "ProductImage" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "CatalogProduct" p
      JOIN "OrganizationMember" m ON m."organizationId" = p."organizationId"
      WHERE p.id = "ProductImage"."productId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS price_tier_public_read ON "PriceTier";
CREATE POLICY price_tier_public_read ON "PriceTier" FOR SELECT USING (true);

DROP POLICY IF EXISTS price_tier_org_write ON "PriceTier";
CREATE POLICY price_tier_org_write ON "PriceTier" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "CatalogProduct" p
      JOIN "OrganizationMember" m ON m."organizationId" = p."organizationId"
      WHERE p.id = "PriceTier"."productId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- 11. Multi-Line BOQ RFQs, Sealed Quotes & Clarifications
DROP POLICY IF EXISTS rfq_public_or_org_read ON "Rfq";
CREATE POLICY rfq_public_or_org_read ON "Rfq" FOR SELECT
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR (visibility = 'BROADCAST' AND status IN ('OPEN', 'UNDER_REVIEW', 'AWARDED'))
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE (m."organizationId" = "Rfq"."buyerOrgId" OR m."organizationId" = ANY("Rfq"."invitedSupplierOrgIds"))
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS rfq_buyer_write ON "Rfq";
CREATE POLICY rfq_buyer_write ON "Rfq" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "Rfq"."buyerOrgId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS rfq_line_item_read ON "RfqLineItem";
CREATE POLICY rfq_line_item_read ON "RfqLineItem" FOR SELECT USING (true);

DROP POLICY IF EXISTS rfq_line_item_write ON "RfqLineItem";
CREATE POLICY rfq_line_item_write ON "RfqLineItem" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "Rfq" r
      JOIN "OrganizationMember" m ON m."organizationId" = r."buyerOrgId"
      WHERE r.id = "RfqLineItem"."rfqId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS quote_participant_access ON "Quote";
CREATE POLICY quote_participant_access ON "Quote" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "Quote"."supplierOrgId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
    OR EXISTS (
      SELECT 1 FROM "Rfq" r
      JOIN "OrganizationMember" m ON m."organizationId" = r."buyerOrgId"
      WHERE r.id = "Quote"."rfqId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS quote_line_item_participant ON "QuoteLineItem";
CREATE POLICY quote_line_item_participant ON "QuoteLineItem" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "Quote" q
      JOIN "Rfq" r ON r.id = q."rfqId"
      JOIN "OrganizationMember" m ON (m."organizationId" = q."supplierOrgId" OR m."organizationId" = r."buyerOrgId")
      WHERE q.id = "QuoteLineItem"."quoteId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS rfq_clarification_access ON "RfqClarification";
CREATE POLICY rfq_clarification_access ON "RfqClarification" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "isPublic" = true
    OR EXISTS (
      SELECT 1 FROM "Rfq" r
      JOIN "OrganizationMember" m ON (m."organizationId" = r."buyerOrgId" OR m."organizationId" = "RfqClarification"."supplierOrgId")
      WHERE r.id = "RfqClarification"."rfqId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- 12. Purchase Orders, Milestone Escrow, Shipments, GRN & Invoices
ALTER TABLE "PurchaseOrder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PurchaseOrder" FORCE ROW LEVEL SECURITY;
ALTER TABLE "PoLineItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PoLineItem" FORCE ROW LEVEL SECURITY;
ALTER TABLE "PoMilestone" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PoMilestone" FORCE ROW LEVEL SECURITY;
ALTER TABLE "EscrowDepositProof" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EscrowDepositProof" FORCE ROW LEVEL SECURITY;
ALTER TABLE "Shipment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Shipment" FORCE ROW LEVEL SECURITY;
ALTER TABLE "GoodsReceiptNote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GoodsReceiptNote" FORCE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS po_participant_access ON "PurchaseOrder";
CREATE POLICY po_participant_access ON "PurchaseOrder" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE (m."organizationId" = "PurchaseOrder"."buyerOrgId" OR m."organizationId" = "PurchaseOrder"."supplierOrgId")
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS po_line_participant ON "PoLineItem";
CREATE POLICY po_line_participant ON "PoLineItem" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "PoLineItem"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS po_milestone_participant ON "PoMilestone";
CREATE POLICY po_milestone_participant ON "PoMilestone" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "PoMilestone"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS deposit_proof_participant ON "EscrowDepositProof";
CREATE POLICY deposit_proof_participant ON "EscrowDepositProof" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "EscrowDepositProof"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS shipment_participant ON "Shipment";
CREATE POLICY shipment_participant ON "Shipment" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "Shipment"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS grn_participant ON "GoodsReceiptNote";
CREATE POLICY grn_participant ON "GoodsReceiptNote" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "GoodsReceiptNote"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS invoice_participant ON "Invoice";
CREATE POLICY invoice_participant ON "Invoice" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "Invoice"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS attachment_participant_access ON "MessageAttachment";
CREATE POLICY attachment_participant_access ON "MessageAttachment"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "Message" m
      JOIN "Conversation" c ON c.id = m."conversationId"
      WHERE m.id = "MessageAttachment"."messageId"
        AND (
          c."clientId" = nullif(current_setting('app.current_user_id', true), '')
          OR c."freelancerId" = nullif(current_setting('app.current_user_id', true), '')
        )
    )
  );

-- 9. B2B Organizations, Team Membership, KYB & Bank Accounts
DROP POLICY IF EXISTS organization_public_read ON "Organization";
CREATE POLICY organization_public_read ON "Organization" FOR SELECT USING (true);

DROP POLICY IF EXISTS organization_member_write ON "Organization";
CREATE POLICY organization_member_write ON "Organization" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "Organization".id
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS org_member_access ON "OrganizationMember";
CREATE POLICY org_member_access ON "OrganizationMember"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "userId" = nullif(current_setting('app.current_user_id', true), '')
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" self
      WHERE self."organizationId" = "OrganizationMember"."organizationId"
        AND self."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND self."isActive" = true
    )
  );

DROP POLICY IF EXISTS kyb_doc_member_access ON "KybDocument";
CREATE POLICY kyb_doc_member_access ON "KybDocument"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "KybDocument"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS bank_account_member_access ON "BankAccount";
CREATE POLICY bank_account_member_access ON "BankAccount"
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "BankAccount"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- 10. Visual Product Catalog, Images & Bulk Price Tiers
DROP POLICY IF EXISTS catalog_product_public_read ON "CatalogProduct";
CREATE POLICY catalog_product_public_read ON "CatalogProduct" FOR SELECT
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "isActive" = true
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "CatalogProduct"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS catalog_product_org_write ON "CatalogProduct";
CREATE POLICY catalog_product_org_write ON "CatalogProduct" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "CatalogProduct"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS product_image_public_read ON "ProductImage";
CREATE POLICY product_image_public_read ON "ProductImage" FOR SELECT USING (true);

DROP POLICY IF EXISTS product_image_org_write ON "ProductImage";
CREATE POLICY product_image_org_write ON "ProductImage" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "CatalogProduct" p
      JOIN "OrganizationMember" m ON m."organizationId" = p."organizationId"
      WHERE p.id = "ProductImage"."productId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS price_tier_public_read ON "PriceTier";
CREATE POLICY price_tier_public_read ON "PriceTier" FOR SELECT USING (true);

DROP POLICY IF EXISTS price_tier_org_write ON "PriceTier";
CREATE POLICY price_tier_org_write ON "PriceTier" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "CatalogProduct" p
      JOIN "OrganizationMember" m ON m."organizationId" = p."organizationId"
      WHERE p.id = "PriceTier"."productId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- 11. Multi-Line BOQ RFQs, Sealed Quotes & Clarifications
DROP POLICY IF EXISTS rfq_public_or_org_read ON "Rfq";
CREATE POLICY rfq_public_or_org_read ON "Rfq" FOR SELECT
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR (visibility = 'BROADCAST' AND status IN ('OPEN', 'UNDER_REVIEW', 'AWARDED'))
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE (m."organizationId" = "Rfq"."buyerOrgId" OR m."organizationId" = ANY("Rfq"."invitedSupplierOrgIds"))
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS rfq_buyer_write ON "Rfq";
CREATE POLICY rfq_buyer_write ON "Rfq" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "Rfq"."buyerOrgId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS rfq_line_item_read ON "RfqLineItem";
CREATE POLICY rfq_line_item_read ON "RfqLineItem" FOR SELECT USING (true);

DROP POLICY IF EXISTS rfq_line_item_write ON "RfqLineItem";
CREATE POLICY rfq_line_item_write ON "RfqLineItem" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "Rfq" r
      JOIN "OrganizationMember" m ON m."organizationId" = r."buyerOrgId"
      WHERE r.id = "RfqLineItem"."rfqId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS quote_participant_access ON "Quote";
CREATE POLICY quote_participant_access ON "Quote" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "Quote"."supplierOrgId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
    OR EXISTS (
      SELECT 1 FROM "Rfq" r
      JOIN "OrganizationMember" m ON m."organizationId" = r."buyerOrgId"
      WHERE r.id = "Quote"."rfqId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS quote_line_item_participant ON "QuoteLineItem";
CREATE POLICY quote_line_item_participant ON "QuoteLineItem" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "Quote" q
      JOIN "Rfq" r ON r.id = q."rfqId"
      JOIN "OrganizationMember" m ON (m."organizationId" = q."supplierOrgId" OR m."organizationId" = r."buyerOrgId")
      WHERE q.id = "QuoteLineItem"."quoteId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS rfq_clarification_access ON "RfqClarification";
CREATE POLICY rfq_clarification_access ON "RfqClarification" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR "isPublic" = true
    OR EXISTS (
      SELECT 1 FROM "Rfq" r
      JOIN "OrganizationMember" m ON (m."organizationId" = r."buyerOrgId" OR m."organizationId" = "RfqClarification"."supplierOrgId")
      WHERE r.id = "RfqClarification"."rfqId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- 12. Purchase Orders, Milestone Escrow, Shipments, GRN & Invoices
ALTER TABLE "PurchaseOrder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PurchaseOrder" FORCE ROW LEVEL SECURITY;
ALTER TABLE "PoLineItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PoLineItem" FORCE ROW LEVEL SECURITY;
ALTER TABLE "PoMilestone" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PoMilestone" FORCE ROW LEVEL SECURITY;
ALTER TABLE "EscrowDepositProof" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EscrowDepositProof" FORCE ROW LEVEL SECURITY;
ALTER TABLE "Shipment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Shipment" FORCE ROW LEVEL SECURITY;
ALTER TABLE "GoodsReceiptNote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GoodsReceiptNote" FORCE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS po_participant_access ON "PurchaseOrder";
CREATE POLICY po_participant_access ON "PurchaseOrder" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE (m."organizationId" = "PurchaseOrder"."buyerOrgId" OR m."organizationId" = "PurchaseOrder"."supplierOrgId")
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS po_line_participant ON "PoLineItem";
CREATE POLICY po_line_participant ON "PoLineItem" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "PoLineItem"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS po_milestone_participant ON "PoMilestone";
CREATE POLICY po_milestone_participant ON "PoMilestone" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "PoMilestone"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS deposit_proof_participant ON "EscrowDepositProof";
CREATE POLICY deposit_proof_participant ON "EscrowDepositProof" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "EscrowDepositProof"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS shipment_participant ON "Shipment";
CREATE POLICY shipment_participant ON "Shipment" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "Shipment"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS grn_participant ON "GoodsReceiptNote";
CREATE POLICY grn_participant ON "GoodsReceiptNote" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "GoodsReceiptNote"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

DROP POLICY IF EXISTS invoice_participant ON "Invoice";
CREATE POLICY invoice_participant ON "Invoice" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "PurchaseOrder" po
      JOIN "OrganizationMember" m ON (m."organizationId" = po."buyerOrgId" OR m."organizationId" = po."supplierOrgId")
      WHERE po.id = "Invoice"."poId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

-- Subscriptions & Governance RLS
ALTER TABLE "SubscriptionPlan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SubscriptionPlan" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subscription_plan_public_read ON "SubscriptionPlan";
CREATE POLICY subscription_plan_public_read ON "SubscriptionPlan" FOR SELECT USING (true);
DROP POLICY IF EXISTS subscription_plan_admin_write ON "SubscriptionPlan";
CREATE POLICY subscription_plan_admin_write ON "SubscriptionPlan" FOR ALL
  USING (current_setting('app.is_admin', true) = 'true');

ALTER TABLE "OrganizationSubscription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrganizationSubscription" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS org_subscription_member_access ON "OrganizationSubscription";
CREATE POLICY org_subscription_member_access ON "OrganizationSubscription" FOR ALL
  USING (
    current_setting('app.is_admin', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM "OrganizationMember" m
      WHERE m."organizationId" = "OrganizationSubscription"."organizationId"
        AND m."userId" = nullif(current_setting('app.current_user_id', true), '')
        AND m."isActive" = true
    )
  );

ALTER TABLE "AdminActionRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminActionRequest" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS admin_action_request_staff_only ON "AdminActionRequest";
CREATE POLICY admin_action_request_staff_only ON "AdminActionRequest" FOR ALL
  USING (current_setting('app.is_admin', true) = 'true');
