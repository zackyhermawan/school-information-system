/*
  Warnings:

  - You are about to drop the column `scheduleId` on the `attendance_sessions` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[teachingAssignmentId,date]` on the table `attendance_sessions` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `teachingAssignmentId` to the `attendance_sessions` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "attendance_sessions" DROP CONSTRAINT "attendance_sessions_scheduleId_fkey";

-- DropIndex
DROP INDEX "attendance_sessions_scheduleId_date_key";

-- AlterTable
ALTER TABLE "attendance_records" ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "attendance_sessions" DROP COLUMN "scheduleId",
ADD COLUMN     "teachingAssignmentId" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "attendance_sessions_teachingAssignmentId_date_key" ON "attendance_sessions"("teachingAssignmentId", "date");

-- AddForeignKey
ALTER TABLE "attendance_sessions" ADD CONSTRAINT "attendance_sessions_teachingAssignmentId_fkey" FOREIGN KEY ("teachingAssignmentId") REFERENCES "teaching_assignments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
