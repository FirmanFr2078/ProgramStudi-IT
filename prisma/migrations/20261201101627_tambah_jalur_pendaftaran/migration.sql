/*
  Warnings:

  - Added the required column `updated_at` to the `tbl_jalur_pendaftaran` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "tbl_jalur_pendaftaran" ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "created_by_id" UUID,
ADD COLUMN     "tampil_publik" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tautan_daftar" VARCHAR(255),
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL,
ADD COLUMN     "updated_by_id" UUID,
ADD COLUMN     "urutan" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "tbl_langkah_pendaftaran" (
    "id_langkah" BIGSERIAL NOT NULL,
    "judul" VARCHAR(150) NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "tbl_langkah_pendaftaran_pkey" PRIMARY KEY ("id_langkah")
);

-- AddForeignKey
ALTER TABLE "tbl_jalur_pendaftaran" ADD CONSTRAINT "tbl_jalur_pendaftaran_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_jalur_pendaftaran" ADD CONSTRAINT "tbl_jalur_pendaftaran_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;
