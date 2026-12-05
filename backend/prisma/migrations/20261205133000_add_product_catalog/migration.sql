-- CreateEnum
CREATE TYPE "ProductAngleTag" AS ENUM ('STUDIO', 'DETAIL', 'PACKAGING', 'FACTORY');

-- CreateEnum
CREATE TYPE "Incoterms" AS ENUM ('EXW', 'FOB', 'CIF', 'DDP');

-- CreateTable
CREATE TABLE "CatalogProduct" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "subCategoryId" TEXT,
    "slug" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "materialOrSpec" TEXT NOT NULL,
    "shortSummary" TEXT NOT NULL,
    "specifications" JSONB NOT NULL DEFAULT '{}',
    "unitOfMeasure" TEXT NOT NULL DEFAULT 'pcs',
    "moq" INTEGER NOT NULL DEFAULT 1,
    "sampleAvailable" BOOLEAN NOT NULL DEFAULT false,
    "samplePrice" DECIMAL(12,2),
    "leadTimeDays" INTEGER NOT NULL DEFAULT 7,
    "incoterms" "Incoterms" NOT NULL DEFAULT 'EXW',
    "specSheetUrl" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductImage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "thumbnailUrl" TEXT,
    "blurDataUrl" TEXT,
    "altText" TEXT,
    "angleTag" "ProductAngleTag" NOT NULL DEFAULT 'STUDIO',
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceTier" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "minQty" INTEGER NOT NULL,
    "maxQty" INTEGER,
    "unitPrice" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "PriceTier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CatalogProduct_slug_key" ON "CatalogProduct"("slug");
CREATE UNIQUE INDEX "CatalogProduct_organizationId_sku_key" ON "CatalogProduct"("organizationId", "sku");
CREATE INDEX "CatalogProduct_isActive_categoryId_createdAt_idx" ON "CatalogProduct"("isActive", "categoryId", "createdAt");
CREATE INDEX "CatalogProduct_organizationId_isActive_idx" ON "CatalogProduct"("organizationId", "isActive");
CREATE INDEX "CatalogProduct_isFeatured_isActive_idx" ON "CatalogProduct"("isFeatured", "isActive");
CREATE INDEX "CatalogProduct_moq_idx" ON "CatalogProduct"("moq");
CREATE INDEX "ProductImage_productId_order_idx" ON "ProductImage"("productId", "order");
CREATE INDEX "PriceTier_productId_minQty_idx" ON "PriceTier"("productId", "minQty");

-- AddForeignKey
ALTER TABLE "CatalogProduct" ADD CONSTRAINT "CatalogProduct_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CatalogProduct" ADD CONSTRAINT "CatalogProduct_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CatalogProduct" ADD CONSTRAINT "CatalogProduct_subCategoryId_fkey" FOREIGN KEY ("subCategoryId") REFERENCES "SubCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CatalogProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PriceTier" ADD CONSTRAINT "PriceTier_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CatalogProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;
