-- AlterTable
ALTER TABLE "User" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ALTER COLUMN "status" SET DEFAULT 'approved';
