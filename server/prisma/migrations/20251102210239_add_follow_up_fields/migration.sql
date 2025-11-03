/*
  Warnings:

  - A unique constraint covering the columns `[originAppointmentId]` on the table `appointments` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "isFollowUp" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "originAppointmentId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "appointments_originAppointmentId_key" ON "appointments"("originAppointmentId");

-- CreateIndex
CREATE INDEX "appointments_originAppointmentId_idx" ON "appointments"("originAppointmentId");

-- CreateIndex
CREATE INDEX "appointments_isFollowUp_idx" ON "appointments"("isFollowUp");

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_originAppointmentId_fkey" FOREIGN KEY ("originAppointmentId") REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
