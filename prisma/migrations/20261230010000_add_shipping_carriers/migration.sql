-- CreateEnum
CREATE TYPE "CarrierStatus" AS ENUM ('DRAFT', 'PUBLIC');

-- CreateEnum
CREATE TYPE "CarrierCoverageRange" AS ENUM ('WORLDWIDE', 'SELECTED_REGION');

-- CreateTable
CREATE TABLE "shipping_carriers" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "status" "CarrierStatus" NOT NULL DEFAULT 'DRAFT',
    "coverageRange" "CarrierCoverageRange" NOT NULL DEFAULT 'WORLDWIDE',
    "coverageRegions" JSONB,
    "contactName" VARCHAR(160) NOT NULL DEFAULT '',
    "contactRole" VARCHAR(120) NOT NULL DEFAULT '',
    "email" VARCHAR(191) NOT NULL DEFAULT '',
    "phone" VARCHAR(80) NOT NULL DEFAULT '',
    "website" VARCHAR(2048) NOT NULL DEFAULT '',
    "address" VARCHAR(500) NOT NULL DEFAULT '',
    "description" TEXT NOT NULL,
    "services" JSONB NOT NULL,
    "logoUrl" VARCHAR(2048) NOT NULL DEFAULT '',
    "coverImageUrl" VARCHAR(2048) NOT NULL DEFAULT '',
    "visibility" JSONB NOT NULL,
    "createdById" VARCHAR(191),
    "updatedById" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipping_carriers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "shipping_carriers_status_idx" ON "shipping_carriers"("status");

-- CreateIndex
CREATE INDEX "shipping_carriers_updatedAt_idx" ON "shipping_carriers"("updatedAt");

-- CreateIndex
CREATE INDEX "shipping_carriers_createdById_idx" ON "shipping_carriers"("createdById");

-- CreateIndex
CREATE INDEX "shipping_carriers_updatedById_idx" ON "shipping_carriers"("updatedById");

-- AddForeignKey
ALTER TABLE "shipping_carriers" ADD CONSTRAINT "shipping_carriers_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipping_carriers" ADD CONSTRAINT "shipping_carriers_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
