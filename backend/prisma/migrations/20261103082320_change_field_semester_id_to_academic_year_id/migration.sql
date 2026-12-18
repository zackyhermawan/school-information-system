/*
  Warnings:

  - You are about to drop the column `semesterId` on the `teaching_assignments` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[classGroupId,academicYearId,subjectId]` on the table `teaching_assignments` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `academicYearId` to the `teaching_assignments` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "teaching_assignments" DROP CONSTRAINT "teaching_assignments_semesterId_fkey";

-- DropIndex
DROP INDEX "teaching_assignments_classGroupId_semesterId_subjectId_key";

-- DropIndex
DROP INDEX "teaching_assignments_semesterId_idx";

-- AlterTable
ALTER TABLE "teaching_assignments" DROP COLUMN "semesterId",
ADD COLUMN     "academicYearId" UUID NOT NULL;

-- CreateIndex
CREATE INDEX "teaching_assignments_academicYearId_idx" ON "teaching_assignments"("academicYearId");

-- CreateIndex
CREATE UNIQUE INDEX "teaching_assignments_classGroupId_academicYearId_subjectId_key" ON "teaching_assignments"("classGroupId", "academicYearId", "subjectId");

-- AddForeignKey
ALTER TABLE "teaching_assignments" ADD CONSTRAINT "teaching_assignments_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "academic_years"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
