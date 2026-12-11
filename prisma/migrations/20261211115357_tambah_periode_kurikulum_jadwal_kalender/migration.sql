/*
  Warnings:

  - You are about to drop the column `dosen` on the `tbl_jadwal` table. All the data in the column will be lost.
  - You are about to drop the column `mata_kuliah` on the `tbl_jadwal` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[kurikulum_id,kode]` on the table `tbl_mata_kuliah` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `mata_kuliah_nama` to the `tbl_jadwal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `periode_id` to the `tbl_jadwal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `tbl_jadwal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `kurikulum_id` to the `tbl_mata_kuliah` table without a default value. This is not possible if the table is not empty.
  - Added the required column `kategori` to the `tbl_tanggal_penting` table without a default value. This is not possible if the table is not empty.
  - Added the required column `periode_id` to the `tbl_tanggal_penting` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "SemesterPeriode" AS ENUM ('Ganjil', 'Genap');

-- CreateEnum
CREATE TYPE "KategoriTanggalPenting" AS ENUM ('Libur Nasional', 'Libur Akademik', 'Akademik');

-- DropIndex
DROP INDEX "tbl_mata_kuliah_kode_key";

-- AlterTable
ALTER TABLE "tbl_dokumen" ADD COLUMN     "kurikulum_id" BIGINT,
ADD COLUMN     "periode_id" BIGINT;

-- AlterTable
ALTER TABLE "tbl_jadwal" DROP COLUMN "dosen",
DROP COLUMN "mata_kuliah",
ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "created_by_id" UUID,
ADD COLUMN     "dosen_id" BIGINT,
ADD COLUMN     "dosen_nama" VARCHAR(150),
ADD COLUMN     "mata_kuliah_id" BIGINT,
ADD COLUMN     "mata_kuliah_nama" VARCHAR(150) NOT NULL,
ADD COLUMN     "periode_id" BIGINT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL,
ADD COLUMN     "updated_by_id" UUID;

-- AlterTable
ALTER TABLE "tbl_mata_kuliah" ADD COLUMN     "kurikulum_id" BIGINT NOT NULL;

-- AlterTable
ALTER TABLE "tbl_tanggal_penting" ADD COLUMN     "kategori" "KategoriTanggalPenting" NOT NULL,
ADD COLUMN     "periode_id" BIGINT NOT NULL;

-- CreateTable
CREATE TABLE "tbl_periode_akademik" (
    "id_periode" BIGSERIAL NOT NULL,
    "tahun_ajaran" VARCHAR(9) NOT NULL,
    "semester" "SemesterPeriode" NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false,
    "created_by_id" UUID,
    "updated_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tbl_periode_akademik_pkey" PRIMARY KEY ("id_periode")
);

-- CreateTable
CREATE TABLE "tbl_kurikulum" (
    "id_kurikulum" BIGSERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "angkatan_mulai" INTEGER NOT NULL,
    "angkatan_selesai" INTEGER,
    "created_by_id" UUID,
    "updated_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tbl_kurikulum_pkey" PRIMARY KEY ("id_kurikulum")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_periode_akademik_tahun_ajaran_semester_key" ON "tbl_periode_akademik"("tahun_ajaran", "semester");

-- CreateIndex
CREATE INDEX "tbl_dokumen_kurikulum_id_idx" ON "tbl_dokumen"("kurikulum_id");

-- CreateIndex
CREATE INDEX "tbl_dokumen_periode_id_idx" ON "tbl_dokumen"("periode_id");

-- CreateIndex
CREATE INDEX "tbl_jadwal_periode_id_idx" ON "tbl_jadwal"("periode_id");

-- CreateIndex
CREATE INDEX "tbl_jadwal_mata_kuliah_id_idx" ON "tbl_jadwal"("mata_kuliah_id");

-- CreateIndex
CREATE INDEX "tbl_jadwal_dosen_id_idx" ON "tbl_jadwal"("dosen_id");

-- CreateIndex
CREATE INDEX "tbl_mata_kuliah_kurikulum_id_idx" ON "tbl_mata_kuliah"("kurikulum_id");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_mata_kuliah_kurikulum_id_kode_key" ON "tbl_mata_kuliah"("kurikulum_id", "kode");

-- CreateIndex
CREATE INDEX "tbl_tanggal_penting_periode_id_idx" ON "tbl_tanggal_penting"("periode_id");

-- AddForeignKey
ALTER TABLE "tbl_periode_akademik" ADD CONSTRAINT "tbl_periode_akademik_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_periode_akademik" ADD CONSTRAINT "tbl_periode_akademik_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_kurikulum" ADD CONSTRAINT "tbl_kurikulum_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_kurikulum" ADD CONSTRAINT "tbl_kurikulum_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_jadwal" ADD CONSTRAINT "tbl_jadwal_periode_id_fkey" FOREIGN KEY ("periode_id") REFERENCES "tbl_periode_akademik"("id_periode") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_jadwal" ADD CONSTRAINT "tbl_jadwal_mata_kuliah_id_fkey" FOREIGN KEY ("mata_kuliah_id") REFERENCES "tbl_mata_kuliah"("id_mata_kuliah") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_jadwal" ADD CONSTRAINT "tbl_jadwal_dosen_id_fkey" FOREIGN KEY ("dosen_id") REFERENCES "tbl_dosen"("id_dosen") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_jadwal" ADD CONSTRAINT "tbl_jadwal_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_jadwal" ADD CONSTRAINT "tbl_jadwal_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_tanggal_penting" ADD CONSTRAINT "tbl_tanggal_penting_periode_id_fkey" FOREIGN KEY ("periode_id") REFERENCES "tbl_periode_akademik"("id_periode") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_mata_kuliah" ADD CONSTRAINT "tbl_mata_kuliah_kurikulum_id_fkey" FOREIGN KEY ("kurikulum_id") REFERENCES "tbl_kurikulum"("id_kurikulum") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_dokumen" ADD CONSTRAINT "tbl_dokumen_kurikulum_id_fkey" FOREIGN KEY ("kurikulum_id") REFERENCES "tbl_kurikulum"("id_kurikulum") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_dokumen" ADD CONSTRAINT "tbl_dokumen_periode_id_fkey" FOREIGN KEY ("periode_id") REFERENCES "tbl_periode_akademik"("id_periode") ON DELETE CASCADE ON UPDATE CASCADE;
