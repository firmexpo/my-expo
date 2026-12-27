-- AlterTable
ALTER TABLE `dealers` ADD COLUMN `listingType` ENUM('DEALER', 'SUPPLIER') NOT NULL DEFAULT 'DEALER';

-- CreateIndex
CREATE INDEX `dealers_status_listingType_idx` ON `dealers`(`status`, `listingType`);
