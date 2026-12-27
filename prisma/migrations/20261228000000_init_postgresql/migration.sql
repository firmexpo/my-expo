-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('ADMIN', 'EDITOR');

-- CreateEnum
CREATE TYPE "PageBuilderMode" AS ENUM ('BLOCKS', 'HTML');

-- CreateEnum
CREATE TYPE "PageBuilderStatus" AS ENUM ('DRAFT', 'DISABLED', 'ENABLED');

-- CreateEnum
CREATE TYPE "SummitStatus" AS ENUM ('DRAFT', 'PENDING', 'REVIEW', 'PUBLIC');

-- CreateEnum
CREATE TYPE "DealerStatus" AS ENUM ('DRAFT', 'PUBLIC');

-- CreateEnum
CREATE TYPE "DealerSupplyRange" AS ENUM ('WORLDWIDE', 'SELECTED_REGION');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_sessions" (
    "id" TEXT NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" VARCHAR(45),
    "userAgent" VARCHAR(255),

    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_builder_pages" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "mode" "PageBuilderMode" NOT NULL DEFAULT 'HTML',
    "status" "PageBuilderStatus" NOT NULL DEFAULT 'DRAFT',
    "pageCodeBase64" TEXT NOT NULL,
    "templateStateBase64" TEXT NOT NULL,
    "createdById" VARCHAR(191),
    "updatedById" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_builder_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "summits" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "status" "SummitStatus" NOT NULL DEFAULT 'DRAFT',
    "metadata" JSONB NOT NULL,
    "pageId" VARCHAR(191) NOT NULL,
    "createdById" VARCHAR(191),
    "updatedById" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "summits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dealers" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "companyName" VARCHAR(220) NOT NULL DEFAULT '',
    "status" "DealerStatus" NOT NULL DEFAULT 'DRAFT',
    "supplyRange" "DealerSupplyRange" NOT NULL DEFAULT 'WORLDWIDE',
    "supplyRegions" JSONB,
    "contactName" VARCHAR(160) NOT NULL DEFAULT '',
    "contactRole" VARCHAR(120) NOT NULL DEFAULT '',
    "email" VARCHAR(191) NOT NULL DEFAULT '',
    "phone" VARCHAR(80) NOT NULL DEFAULT '',
    "website" VARCHAR(2048) NOT NULL DEFAULT '',
    "address" VARCHAR(500) NOT NULL DEFAULT '',
    "description" TEXT NOT NULL,
    "brands" JSONB NOT NULL,
    "categories" JSONB NOT NULL,
    "highlights" JSONB NOT NULL,
    "logoUrl" VARCHAR(2048) NOT NULL DEFAULT '',
    "coverImageUrl" VARCHAR(2048) NOT NULL DEFAULT '',
    "visibility" JSONB NOT NULL,
    "createdById" VARCHAR(191),
    "updatedById" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dealers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "global_settings" (
    "key" VARCHAR(100) NOT NULL,
    "value" JSONB NOT NULL,
    "updatedById" VARCHAR(191),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "global_settings_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "admin_users_isActive_idx" ON "admin_users"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "admin_sessions_tokenHash_key" ON "admin_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "admin_sessions_userId_idx" ON "admin_sessions"("userId");

-- CreateIndex
CREATE INDEX "admin_sessions_expiresAt_idx" ON "admin_sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "page_builder_pages_status_idx" ON "page_builder_pages"("status");

-- CreateIndex
CREATE INDEX "page_builder_pages_updatedAt_idx" ON "page_builder_pages"("updatedAt");

-- CreateIndex
CREATE INDEX "page_builder_pages_createdById_idx" ON "page_builder_pages"("createdById");

-- CreateIndex
CREATE INDEX "page_builder_pages_updatedById_idx" ON "page_builder_pages"("updatedById");

-- CreateIndex
CREATE UNIQUE INDEX "summits_slug_key" ON "summits"("slug");

-- CreateIndex
CREATE INDEX "summits_status_idx" ON "summits"("status");

-- CreateIndex
CREATE INDEX "summits_pageId_idx" ON "summits"("pageId");

-- CreateIndex
CREATE INDEX "summits_updatedAt_idx" ON "summits"("updatedAt");

-- CreateIndex
CREATE INDEX "summits_createdById_idx" ON "summits"("createdById");

-- CreateIndex
CREATE INDEX "summits_updatedById_idx" ON "summits"("updatedById");

-- CreateIndex
CREATE INDEX "dealers_status_idx" ON "dealers"("status");

-- CreateIndex
CREATE INDEX "dealers_updatedAt_idx" ON "dealers"("updatedAt");

-- CreateIndex
CREATE INDEX "dealers_createdById_idx" ON "dealers"("createdById");

-- CreateIndex
CREATE INDEX "dealers_updatedById_idx" ON "dealers"("updatedById");

-- CreateIndex
CREATE INDEX "global_settings_updatedById_idx" ON "global_settings"("updatedById");

-- AddForeignKey
ALTER TABLE "admin_sessions" ADD CONSTRAINT "admin_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "admin_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "page_builder_pages" ADD CONSTRAINT "page_builder_pages_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "page_builder_pages" ADD CONSTRAINT "page_builder_pages_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "summits" ADD CONSTRAINT "summits_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "page_builder_pages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "summits" ADD CONSTRAINT "summits_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "summits" ADD CONSTRAINT "summits_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dealers" ADD CONSTRAINT "dealers_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dealers" ADD CONSTRAINT "dealers_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_settings" ADD CONSTRAINT "global_settings_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

