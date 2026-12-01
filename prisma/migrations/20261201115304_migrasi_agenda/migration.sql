/*
  Warnings:

  - You are about to drop the `tbl_agenda` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tbl_agenda_jadwal` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "tbl_agenda" DROP CONSTRAINT "tbl_event_created_by_id_fkey";

-- DropForeignKey
ALTER TABLE "tbl_agenda" DROP CONSTRAINT "tbl_event_updated_by_id_fkey";

-- DropForeignKey
ALTER TABLE "tbl_agenda_jadwal" DROP CONSTRAINT "tbl_event_jadwal_event_id_fkey";

-- DropTable
DROP TABLE "tbl_agenda";

-- DropTable
DROP TABLE "tbl_agenda_jadwal";

-- CreateTable
CREATE TABLE "tbl_event" (
    "id_event" BIGSERIAL NOT NULL,
    "slug" VARCHAR(150) NOT NULL,
    "judul" VARCHAR(200) NOT NULL,
    "ringkasan" VARCHAR(300) NOT NULL,
    "konten" TEXT[],
    "kategori" "KategoriEvent" NOT NULL,
    "status" "StatusKegiatan" NOT NULL DEFAULT 'Direncanakan',
    "tanggal_mulai" DATE NOT NULL,
    "tanggal_selesai" DATE,
    "lokasi" VARCHAR(200) NOT NULL,
    "tautan_daftar" VARCHAR(255),
    "gambar" VARCHAR(255),
    "tampil_publik" BOOLEAN NOT NULL DEFAULT false,
    "unggulan" BOOLEAN NOT NULL DEFAULT false,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "created_by_id" UUID,
    "updated_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tbl_event_pkey" PRIMARY KEY ("id_event")
);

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
CREATE UNIQUE INDEX "tbl_event_slug_key" ON "tbl_event"("slug");

-- CreateIndex
CREATE INDEX "tbl_event_tanggal_mulai_idx" ON "tbl_event"("tanggal_mulai");

-- CreateIndex
CREATE INDEX "tbl_event_jadwal_event_id_idx" ON "tbl_event_jadwal"("event_id");

-- AddForeignKey
ALTER TABLE "tbl_event" ADD CONSTRAINT "tbl_event_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_event" ADD CONSTRAINT "tbl_event_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "tbl_profiles"("id_profile") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_event_jadwal" ADD CONSTRAINT "tbl_event_jadwal_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "tbl_event"("id_event") ON DELETE CASCADE ON UPDATE CASCADE;
