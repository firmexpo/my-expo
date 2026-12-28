-- CreateEnum
CREATE TYPE "LaunchStatus" AS ENUM ('DRAFT', 'PENDING', 'REVIEW', 'PUBLIC');

-- CreateTable
CREATE TABLE "launches" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "status" "LaunchStatus" NOT NULL DEFAULT 'DRAFT',
    "metadata" JSONB NOT NULL,
    "pageId" VARCHAR(191) NOT NULL,
    "createdById" VARCHAR(191),
    "updatedById" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "launches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "launches_slug_key" ON "launches"("slug");

-- CreateIndex
CREATE INDEX "launches_status_idx" ON "launches"("status");

-- CreateIndex
CREATE INDEX "launches_pageId_idx" ON "launches"("pageId");

-- CreateIndex
CREATE INDEX "launches_updatedAt_idx" ON "launches"("updatedAt");

-- CreateIndex
CREATE INDEX "launches_createdById_idx" ON "launches"("createdById");

-- CreateIndex
CREATE INDEX "launches_updatedById_idx" ON "launches"("updatedById");

-- AddForeignKey
ALTER TABLE "launches" ADD CONSTRAINT "launches_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "page_builder_pages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "launches" ADD CONSTRAINT "launches_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "launches" ADD CONSTRAINT "launches_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
