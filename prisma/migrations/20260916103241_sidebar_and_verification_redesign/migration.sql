/*
  Warnings:

  - You are about to drop the column `citizenshipDocUrl` on the `Owner` table. All the data in the column will be lost.
  - You are about to drop the column `housePhotoUrl` on the `Owner` table. All the data in the column will be lost.
  - You are about to drop the column `ownershipDocUrl` on the `Owner` table. All the data in the column will be lost.
  - You are about to drop the column `utilityBillUrl` on the `Owner` table. All the data in the column will be lost.
  - You are about to drop the column `citizenshipDocUrl` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `nidDocUrl` on the `User` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "IdentityDocType" AS ENUM ('CITIZENSHIP', 'NID');

-- AlterTable
ALTER TABLE "Owner" DROP COLUMN "citizenshipDocUrl",
DROP COLUMN "housePhotoUrl",
DROP COLUMN "ownershipDocUrl",
DROP COLUMN "utilityBillUrl",
ADD COLUMN     "idBackUrl" TEXT,
ADD COLUMN     "idFrontUrl" TEXT,
ADD COLUMN     "idType" "IdentityDocType",
ADD COLUMN     "secondDocUrl" TEXT,
ADD COLUMN     "verificationRemarks" TEXT;

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "approvalRemarks" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "citizenshipDocUrl",
DROP COLUMN "nidDocUrl",
ADD COLUMN     "idBackUrl" TEXT,
ADD COLUMN     "idFrontUrl" TEXT,
ADD COLUMN     "idType" "IdentityDocType";
