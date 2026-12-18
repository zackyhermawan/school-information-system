/*
  Warnings:

  - You are about to drop the column `academicYearId` on the `teaching_assignments` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[classGroupId,subjectId]` on the table `teaching_assignments` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "teaching_assignments" DROP CONSTRAINT "teaching_assignments_academicYearId_fkey";

-- DropIndex
DROP INDEX "teaching_assignments_academicYearId_idx";

-- DropIndex
DROP INDEX "teaching_assignments_classGroupId_academicYearId_subjectId_key";

-- AlterTable
ALTER TABLE "teaching_assignments" DROP COLUMN "academicYearId";

-- CreateIndex
CREATE UNIQUE INDEX "teaching_assignments_classGroupId_subjectId_key" ON "teaching_assignments"("classGroupId", "subjectId");
