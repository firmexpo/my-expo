-- CreateTable
CREATE TABLE `dealers` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `companyName` VARCHAR(220) NOT NULL DEFAULT '',
    `status` ENUM('DRAFT', 'PUBLIC') NOT NULL DEFAULT 'DRAFT',
    `contactName` VARCHAR(160) NOT NULL DEFAULT '',
    `contactRole` VARCHAR(120) NOT NULL DEFAULT '',
    `email` VARCHAR(191) NOT NULL DEFAULT '',
    `phone` VARCHAR(80) NOT NULL DEFAULT '',
    `website` VARCHAR(2048) NOT NULL DEFAULT '',
    `address` VARCHAR(500) NOT NULL DEFAULT '',
    `description` TEXT NOT NULL,
    `brands` JSON NOT NULL,
    `categories` JSON NOT NULL,
    `highlights` JSON NOT NULL,
    `logoUrl` VARCHAR(2048) NOT NULL DEFAULT '',
    `coverImageUrl` VARCHAR(2048) NOT NULL DEFAULT '',
    `visibility` JSON NOT NULL,
    `createdById` VARCHAR(191) NULL,
    `updatedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `dealers_status_idx`(`status`),
    INDEX `dealers_updatedAt_idx`(`updatedAt`),
    INDEX `dealers_createdById_idx`(`createdById`),
    INDEX `dealers_updatedById_idx`(`updatedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `dealers` ADD CONSTRAINT `dealers_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dealers` ADD CONSTRAINT `dealers_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
