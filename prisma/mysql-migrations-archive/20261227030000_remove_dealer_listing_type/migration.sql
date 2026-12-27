-- DropIndex
DROP INDEX `dealers_status_listingType_idx` ON `dealers`;

-- AlterTable
ALTER TABLE `dealers` DROP COLUMN `listingType`;
