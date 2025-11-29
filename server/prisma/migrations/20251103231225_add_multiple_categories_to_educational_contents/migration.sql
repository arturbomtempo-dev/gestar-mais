/*
  Warnings:

  - You are about to drop the column `categoryId` on the `educational_contents` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."educational_contents" DROP CONSTRAINT "educational_contents_categoryId_fkey";

-- AlterTable
ALTER TABLE "public"."educational_contents" DROP COLUMN "categoryId";

-- CreateTable
CREATE TABLE "public"."category_educational_contents" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "educationalContentId" TEXT NOT NULL,

    CONSTRAINT "category_educational_contents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "category_educational_contents_categoryId_educationalContent_key" ON "public"."category_educational_contents"("categoryId", "educationalContentId");

-- AddForeignKey
ALTER TABLE "public"."category_educational_contents" ADD CONSTRAINT "category_educational_contents_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."category_educational_contents" ADD CONSTRAINT "category_educational_contents_educationalContentId_fkey" FOREIGN KEY ("educationalContentId") REFERENCES "public"."educational_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
