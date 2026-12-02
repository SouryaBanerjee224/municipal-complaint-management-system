-- CreateEnum
CREATE TYPE "DepartmentReportStatus" AS ENUM ('PENDING', 'ACCEPTED', 'RETURNED');

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'DEPARTMENT_OFFICER';

-- AlterTable
ALTER TABLE "Complaint" ADD COLUMN     "wardNumber" TEXT NOT NULL DEFAULT 'Not specified';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "departmentId" INTEGER;

-- CreateTable
CREATE TABLE "DepartmentReport" (
    "id" SERIAL NOT NULL,
    "reportText" TEXT NOT NULL,
    "status" "DepartmentReportStatus" NOT NULL DEFAULT 'PENDING',
    "complaintId" INTEGER NOT NULL,
    "submittedById" INTEGER NOT NULL,
    "adminRemarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DepartmentReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DepartmentReport_complaintId_idx" ON "DepartmentReport"("complaintId");

-- CreateIndex
CREATE INDEX "DepartmentReport_submittedById_idx" ON "DepartmentReport"("submittedById");

-- CreateIndex
CREATE INDEX "DepartmentReport_status_idx" ON "DepartmentReport"("status");

-- CreateIndex
CREATE INDEX "Complaint_wardNumber_idx" ON "Complaint"("wardNumber");

-- CreateIndex
CREATE INDEX "User_departmentId_idx" ON "User"("departmentId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentReport" ADD CONSTRAINT "DepartmentReport_complaintId_fkey" FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentReport" ADD CONSTRAINT "DepartmentReport_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
