/*
  Warnings:

  - You are about to drop the column `waktu` on the `tbl_event` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "tbl_event" DROP COLUMN "waktu",
ADD COLUMN     "created_by_id" UUID,
ADD COLUMN     "status" "StatusKegiatan" NOT NULL DEFAULT 'Direncanakan',
ADD COLUMN     "tampil_publik" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "unggulan" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "updated_by_id" UUID,
ADD COLUMN     "urutan" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "tbl_event_jadwal" (
    "id_jadwal" BIGSERIAL NOT NULL,
    "event_id" BIGINT NOT NULL,
    "tanggal" DATE,
    "jam_mulai" VARCHAR(5) NOT NULL,
    "jam_selesai" VARCHAR(5),
    "judul" VARCHAR(150) NOT NULL,
    "pembicara" VARCHAR(150),
    "deskripsi" TEXT,
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "tbl_event_jadwal_pkey" PRIMARY KEY ("id_jadwal")
);

-- CreateIndex
CREATE INDEX "tbl_event_jadwal_event_id_idx" ON "tbl_event_jadwal"("event_id");

-- CreateIndex
CREATE INDEX "tbl_event_tanggal_mulai_idx" ON "tbl_event"("tanggal_mulai");

-- AddForeignKey
ALTER TABLE "tbl_event" ADD CONSTRAINT "tbl_event_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_event" ADD CONSTRAINT "tbl_event_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_event_jadwal" ADD CONSTRAINT "tbl_event_jadwal_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "tbl_event"("id_event") ON DELETE CASCADE ON UPDATE CASCADE;
