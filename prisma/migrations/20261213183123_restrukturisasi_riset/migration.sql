/*
  Warnings:

  - The `anggota` column on the `tbl_riset` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `luaran` column on the `tbl_riset` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "tbl_riset" ADD COLUMN     "indeksasi" VARCHAR(100),
ADD COLUMN     "publikasi" VARCHAR(300),
ALTER COLUMN "judul" SET DATA TYPE TEXT,
DROP COLUMN "anggota",
ADD COLUMN     "anggota" JSONB NOT NULL DEFAULT '[]',
ALTER COLUMN "sumber_dana" DROP NOT NULL,
DROP COLUMN "luaran",
ADD COLUMN     "luaran" JSONB NOT NULL DEFAULT '[]',
ALTER COLUMN "skema" DROP NOT NULL;
