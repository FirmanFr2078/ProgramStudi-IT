-- Rename tabel utama + PK-nya
ALTER TABLE "tbl_event" RENAME TO "tbl_agenda";
ALTER TABLE "tbl_agenda" RENAME COLUMN "id_event" TO "id_agenda";

-- Rename sub-tabel jadwal + FK-nya
ALTER TABLE "tbl_event_jadwal" RENAME TO "tbl_agenda_jadwal";
ALTER TABLE "tbl_agenda_jadwal" RENAME COLUMN "event_id" TO "agenda_id";