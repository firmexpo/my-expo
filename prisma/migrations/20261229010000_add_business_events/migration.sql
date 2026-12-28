-- CreateEnum
CREATE TYPE "BusinessEventStatus" AS ENUM ('DRAFT', 'PENDING', 'REVIEW', 'PUBLIC');

-- CreateTable
CREATE TABLE "business_events" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "status" "BusinessEventStatus" NOT NULL DEFAULT 'DRAFT',
    "metadata" JSONB NOT NULL,
    "pageId" VARCHAR(191) NOT NULL,
    "createdById" VARCHAR(191),
    "updatedById" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "business_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "business_events_slug_key" ON "business_events"("slug");

-- CreateIndex
CREATE INDEX "business_events_status_idx" ON "business_events"("status");

-- CreateIndex
CREATE INDEX "business_events_pageId_idx" ON "business_events"("pageId");

-- CreateIndex
CREATE INDEX "business_events_updatedAt_idx" ON "business_events"("updatedAt");

-- CreateIndex
CREATE INDEX "business_events_createdById_idx" ON "business_events"("createdById");

-- CreateIndex
CREATE INDEX "business_events_updatedById_idx" ON "business_events"("updatedById");

-- AddForeignKey
ALTER TABLE "business_events" ADD CONSTRAINT "business_events_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "page_builder_pages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business_events" ADD CONSTRAINT "business_events_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business_events" ADD CONSTRAINT "business_events_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
