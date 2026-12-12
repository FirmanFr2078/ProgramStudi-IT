/*
  Warnings:

  - A unique constraint covering the columns `[nuptk]` on the table `tbl_dosen` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `nuptk` to the `tbl_dosen` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "tbl_dosen" ADD COLUMN     "nuptk" VARCHAR(16) NOT NULL,
ALTER COLUMN "nidn" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "tbl_dosen_nuptk_key" ON "tbl_dosen"("nuptk");
