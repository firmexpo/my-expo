-- CreateEnum
CREATE TYPE "ShippingQuoteStatus" AS ENUM ('OPEN', 'AWARDED', 'CLOSED');

-- CreateEnum
CREATE TYPE "ShippingQuoteOfferStatus" AS ENUM ('PENDING', 'APPROVED', 'DECLINED', 'ACCEPTED');

-- CreateEnum
CREATE TYPE "ShippingQuoteMode" AS ENUM ('OCEAN', 'AIR', 'ROAD', 'RAIL', 'MULTIMODAL', 'OTHER');

-- CreateTable
CREATE TABLE "shipping_quote_requests" (
    "id" TEXT NOT NULL,
    "reference" VARCHAR(24) NOT NULL,
    "trackingToken" VARCHAR(64) NOT NULL,
    "status" "ShippingQuoteStatus" NOT NULL DEFAULT 'OPEN',
    "mode" "ShippingQuoteMode" NOT NULL DEFAULT 'OCEAN',
    "preferredCarrierId" VARCHAR(191),
    "contactName" VARCHAR(160) NOT NULL,
    "companyName" VARCHAR(200) NOT NULL DEFAULT '',
    "email" VARCHAR(191) NOT NULL,
    "phone" VARCHAR(80) NOT NULL DEFAULT '',
    "originCountry" VARCHAR(120) NOT NULL,
    "originCity" VARCHAR(160) NOT NULL,
    "originPostalCode" VARCHAR(40) NOT NULL DEFAULT '',
    "destinationCountry" VARCHAR(120) NOT NULL,
    "destinationCity" VARCHAR(160) NOT NULL,
    "destinationPostalCode" VARCHAR(40) NOT NULL DEFAULT '',
    "cargoDescription" TEXT NOT NULL,
    "weightKg" DOUBLE PRECISION,
    "volumeCbm" DOUBLE PRECISION,
    "palletCount" INTEGER,
    "incoterms" VARCHAR(40) NOT NULL DEFAULT '',
    "readyDate" TIMESTAMP(3),
    "targetDeliveryDate" TIMESTAMP(3),
    "notes" TEXT NOT NULL DEFAULT '',
    "adminNotes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipping_quote_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shipping_quote_offers" (
    "id" TEXT NOT NULL,
    "requestId" VARCHAR(191) NOT NULL,
    "carrierId" VARCHAR(191),
    "companyName" VARCHAR(200) NOT NULL,
    "contactName" VARCHAR(160) NOT NULL,
    "contactEmail" VARCHAR(191) NOT NULL,
    "contactPhone" VARCHAR(80) NOT NULL DEFAULT '',
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'USD',
    "transitDays" INTEGER,
    "validUntil" TIMESTAMP(3),
    "details" TEXT NOT NULL DEFAULT '',
    "status" "ShippingQuoteOfferStatus" NOT NULL DEFAULT 'PENDING',
    "adminNotes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipping_quote_offers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "shipping_quote_requests_reference_key" ON "shipping_quote_requests"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "shipping_quote_requests_trackingToken_key" ON "shipping_quote_requests"("trackingToken");

-- CreateIndex
CREATE INDEX "shipping_quote_requests_status_idx" ON "shipping_quote_requests"("status");

-- CreateIndex
CREATE INDEX "shipping_quote_requests_createdAt_idx" ON "shipping_quote_requests"("createdAt");

-- CreateIndex
CREATE INDEX "shipping_quote_requests_preferredCarrierId_idx" ON "shipping_quote_requests"("preferredCarrierId");

-- CreateIndex
CREATE INDEX "shipping_quote_offers_requestId_idx" ON "shipping_quote_offers"("requestId");

-- CreateIndex
CREATE INDEX "shipping_quote_offers_carrierId_idx" ON "shipping_quote_offers"("carrierId");

-- CreateIndex
CREATE INDEX "shipping_quote_offers_status_idx" ON "shipping_quote_offers"("status");

-- AddForeignKey
ALTER TABLE "shipping_quote_requests" ADD CONSTRAINT "shipping_quote_requests_preferredCarrierId_fkey" FOREIGN KEY ("preferredCarrierId") REFERENCES "shipping_carriers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipping_quote_offers" ADD CONSTRAINT "shipping_quote_offers_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "shipping_quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipping_quote_offers" ADD CONSTRAINT "shipping_quote_offers_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "shipping_carriers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
