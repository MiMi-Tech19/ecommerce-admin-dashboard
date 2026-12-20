/*
  Warnings:

  - A unique constraint covering the columns `[pendingRequesterId]` on the table `PromotionRequest` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "PromotionRequest" ADD COLUMN     "pendingRequesterId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "PromotionRequest_pendingRequesterId_key" ON "PromotionRequest"("pendingRequesterId");
