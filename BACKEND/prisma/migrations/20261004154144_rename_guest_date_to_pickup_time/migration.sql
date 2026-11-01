/*
  Warnings:

  - You are about to drop the column `guestDate` on the `FoodDonation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "FoodDonation" DROP COLUMN "guestDate",
ADD COLUMN     "pickupTime" TIMESTAMP(3);
