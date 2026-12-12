/*
  Warnings:

  - Added the required column `tanggal_pengajuan` to the `tbl_hki` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `tbl_hki` table without a default value. This is not possible if the table is not empty.
  - Added the required column `skema` to the `tbl_riset` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `tbl_riset` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "tbl_hki" ADD COLUMN     "bidang" VARCHAR(100),
ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "created_by_id" UUID,
ADD COLUMN     "link_verifikasi" VARCHAR(255),
ADD COLUMN     "sertifikat" VARCHAR(255),
ADD COLUMN     "sertifikat_mime" VARCHAR(100),
ADD COLUMN     "tampil_publik" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tanggal_pengajuan" DATE NOT NULL,
ADD COLUMN     "tanggal_terbit" DATE,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL,
ADD COLUMN     "updated_by_id" UUID;

-- AlterTable
ALTER TABLE "tbl_riset" ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "created_by_id" UUID,
ADD COLUMN     "luaran" TEXT[],
ADD COLUMN     "skema" VARCHAR(150) NOT NULL,
ADD COLUMN     "tampil_publik" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL,
ADD COLUMN     "updated_by_id" UUID;

-- CreateIndex
CREATE INDEX "tbl_hki_jenis_idx" ON "tbl_hki"("jenis");

-- CreateIndex
CREATE INDEX "tbl_hki_tahun_idx" ON "tbl_hki"("tahun");

-- CreateIndex
CREATE INDEX "tbl_riset_jenis_idx" ON "tbl_riset"("jenis");

-- CreateIndex
CREATE INDEX "tbl_riset_tahun_idx" ON "tbl_riset"("tahun");

-- AddForeignKey
ALTER TABLE "tbl_riset" ADD CONSTRAINT "tbl_riset_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_riset" ADD CONSTRAINT "tbl_riset_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_hki" ADD CONSTRAINT "tbl_hki_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_hki" ADD CONSTRAINT "tbl_hki_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;
