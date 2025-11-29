/*
  Warnings:

  - You are about to drop the column `recordNumber` on the `medical_records` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "medical_records_recordNumber_key";

-- AlterTable
ALTER TABLE "medical_records" DROP COLUMN "recordNumber";
