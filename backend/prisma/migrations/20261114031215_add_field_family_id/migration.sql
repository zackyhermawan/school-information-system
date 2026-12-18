-- AlterTable
ALTER TABLE "refresh_tokens" ADD COLUMN     "familyId" UUID;

-- CreateIndex
CREATE INDEX "refresh_tokens_familyId_idx" ON "refresh_tokens"("familyId");
