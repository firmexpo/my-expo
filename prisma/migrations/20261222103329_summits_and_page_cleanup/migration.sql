-- DropIndex
DROP INDEX `page_builder_pages_route_idx` ON `page_builder_pages`;

-- AlterTable
ALTER TABLE `page_builder_pages` DROP COLUMN `description`,
    DROP COLUMN `route`;

-- CreateTable
CREATE TABLE `summits` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `status` ENUM('DRAFT', 'PENDING', 'REVIEW', 'PUBLIC') NOT NULL DEFAULT 'DRAFT',
    `metadata` JSON NOT NULL,
    `pageId` VARCHAR(191) NOT NULL,
    `createdById` VARCHAR(191) NULL,
    `updatedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `summits_slug_key`(`slug`),
    INDEX `summits_status_idx`(`status`),
    INDEX `summits_pageId_idx`(`pageId`),
    INDEX `summits_updatedAt_idx`(`updatedAt`),
    INDEX `summits_createdById_idx`(`createdById`),
    INDEX `summits_updatedById_idx`(`updatedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `summits` ADD CONSTRAINT `summits_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `page_builder_pages`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `summits` ADD CONSTRAINT `summits_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `summits` ADD CONSTRAINT `summits_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
