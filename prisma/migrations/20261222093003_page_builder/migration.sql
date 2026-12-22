-- CreateTable
CREATE TABLE `page_builder_pages` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `route` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `mode` ENUM('BLOCKS', 'HTML') NOT NULL DEFAULT 'HTML',
    `status` ENUM('DRAFT', 'DISABLED', 'ENABLED') NOT NULL DEFAULT 'DRAFT',
    `pageCodeBase64` LONGTEXT NOT NULL,
    `templateStateBase64` LONGTEXT NOT NULL,
    `createdById` VARCHAR(191) NULL,
    `updatedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `page_builder_pages_route_idx`(`route`),
    INDEX `page_builder_pages_status_idx`(`status`),
    INDEX `page_builder_pages_updatedAt_idx`(`updatedAt`),
    INDEX `page_builder_pages_createdById_idx`(`createdById`),
    INDEX `page_builder_pages_updatedById_idx`(`updatedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `page_builder_pages` ADD CONSTRAINT `page_builder_pages_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `page_builder_pages` ADD CONSTRAINT `page_builder_pages_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
