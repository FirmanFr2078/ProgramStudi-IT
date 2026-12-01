import "server-only"

import type { KategoriEvent as PrismaKategoriEvent, Prisma } from "@generated/client"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import { deleteFile, getPublicUrl } from "@/lib/storage"
import {
  EVENT_GAMBAR_FOLDER,
  type EventAdmin,
  type EventAttribution,
  type EventInput,
  type EventJadwalAdmin,
  type EventJadwalInput,
  type KategoriEvent,
} from "@/types"

const ENTITY = "tbl_event"

// ============================================================
// TANGGAL
// Kolom @db.Date disimpan tengah malam UTC -- konversi string <-> Date
// SELALU lewat UTC supaya tanggalnya tidak bergeser sehari di zona WIB.
// ============================================================

const toIsoDate = (value: Date) => value.toISOString().slice(0, 10)
const toDbDate = (value: string) => new Date(`${value}T00:00:00.000Z`)
const toDbDateOrNull = (value: string | null) => (value ? toDbDate(value) : null)

// ============================================================
// GAMBAR
// ============================================================

function resolveImage(value: string | null): string | null {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  return getPublicUrl("images", value) ?? value
}

/** Hapus satu file dari Storage, hanya kalau path-nya di folder "event/". Best-effort. */
async function removeEventImageIfOwned(path: string | null | undefined) {
  if (!path || !path.startsWith(`${EVENT_GAMBAR_FOLDER}/`)) return
  try {
    await deleteFile("images", path)
  } catch (error) {
    console.error("[EVENT_IMAGE_CLEANUP]", error)
  }
}

// ============================================================
// KATEGORI
// @map di schema cuma ngatur nilai di DB -- tipe TS Prisma tetap pakai
// nama enum tanpa spasi ("KuliahUmum"), sedangkan tipe domain/UI pakai
// label berspasi ("Kuliah Umum"). Konversi dua arah di sini.
// ============================================================

const KATEGORI_TO_DB: Record<KategoriEvent, PrismaKategoriEvent> = {
  Seminar: "Seminar",
  Workshop: "Workshop",
  Lomba: "Lomba",
  "Kuliah Umum": "KuliahUmum",
  Lainnya: "Lainnya",
}

const KATEGORI_FROM_DB: Record<PrismaKategoriEvent, KategoriEvent> = {
  Seminar: "Seminar",
  Workshop: "Workshop",
  Lomba: "Lomba",
  KuliahUmum: "Kuliah Umum",
  Lainnya: "Lainnya",
}

// ============================================================
// INCLUDE & MAPPER
// ============================================================

const EVENT_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true } },
  updated_by: { select: { id_profile: true, nama: true } },
  jadwal: { orderBy: [{ urutan: "asc" }, { jam_mulai: "asc" }] },
} satisfies Prisma.tbl_eventInclude

type EventRow = Prisma.tbl_eventGetPayload<{ include: typeof EVENT_ADMIN_INCLUDE }>
type EventJadwalRow = EventRow["jadwal"][number]

function toAttribution(row: { id_profile: string; nama: string } | null): EventAttribution {
  return row ? { id: row.id_profile, nama: row.nama } : null
}

function toEventJadwalAdmin(row: EventJadwalRow): EventJadwalAdmin {
  return {
    id: String(row.id_jadwal),
    tanggal: row.tanggal ? toIsoDate(row.tanggal) : null,
    jamMulai: row.jam_mulai,
    jamSelesai: row.jam_selesai,
    judul: row.judul,
    pembicara: row.pembicara,
    deskripsi: row.deskripsi,
    urutan: row.urutan,
  }
}

function toEventAdmin(row: EventRow): EventAdmin {
  return {
    id: String(row.id_event),
    slug: row.slug,
    judul: row.judul,
    ringkasan: row.ringkasan,
    konten: row.konten,
    kategori: KATEGORI_FROM_DB[row.kategori],
    status: row.status,
    tanggalMulai: toIsoDate(row.tanggal_mulai),
    tanggalSelesai: row.tanggal_selesai ? toIsoDate(row.tanggal_selesai) : null,
    lokasi: row.lokasi,
    tautanDaftar: row.tautan_daftar,
    gambar: resolveImage(row.gambar),
    gambarPath: row.gambar,
    tampilPublik: row.tampil_publik,
    unggulan: row.unggulan,
    urutan: row.urutan,
    jadwal: row.jadwal.map(toEventJadwalAdmin),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

// ============================================================
// INPUT -> DATA PRISMA
// ============================================================

function toEventRowData(input: EventInput) {
  return {
    slug: input.slug,
    judul: input.judul,
    ringkasan: input.ringkasan,
    konten: input.konten,
    kategori: KATEGORI_TO_DB[input.kategori],
    status: input.status,
    tanggal_mulai: toDbDate(input.tanggalMulai),
    tanggal_selesai: toDbDateOrNull(input.tanggalSelesai),
    lokasi: input.lokasi,
    tautan_daftar: input.tautanDaftar,
    gambar: input.gambar,
    tampil_publik: input.tampilPublik,
    unggulan: input.unggulan,
    urutan: input.urutan,
  }
}

function toJadwalCreateData(jadwal: EventJadwalInput[]) {
  return jadwal.map((item) => ({
    tanggal: toDbDateOrNull(item.tanggal),
    jam_mulai: item.jamMulai,
    jam_selesai: item.jamSelesai,
    judul: item.judul,
    pembicara: item.pembicara,
    deskripsi: item.deskripsi,
    urutan: item.urutan,
  }))
}

// ============================================================
// QUERY & MUTASI
// ============================================================

export async function listEventAdmin(): Promise<EventAdmin[]> {
  const rows = await prisma.tbl_event.findMany({
    include: EVENT_ADMIN_INCLUDE,
    orderBy: [{ tanggal_mulai: "desc" }, { id_event: "desc" }],
  })
  return rows.map(toEventAdmin)
}

export async function getEventByIdAdmin(id: bigint): Promise<EventAdmin | null> {
  const row = await prisma.tbl_event.findUnique({
    where: { id_event: id },
    include: EVENT_ADMIN_INCLUDE,
  })
  return row ? toEventAdmin(row) : null
}

export async function createEvent(input: EventInput, actor: Actor): Promise<EventAdmin> {
  const row = await prisma.tbl_event.create({
    data: {
      ...toEventRowData(input),
      ...stampCreatedBy(actor),
      jadwal: { create: toJadwalCreateData(input.jadwal) },
    },
    include: EVENT_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_event,
    deskripsi: `${actor.nama} membuat event "${row.judul}".`,
    dataBaru: input,
  })

  return toEventAdmin(row)
}

export async function updateEvent(id: bigint, input: EventInput, actor: Actor): Promise<EventAdmin> {
  const before = await prisma.tbl_event.findUniqueOrThrow({ where: { id_event: id } })

  // Rundown diganti total tiap update (bukan di-diff per baris) -- lebih sederhana &
  // cukup aman karena skala per event kecil (maks 50 sesi). Dibungkus transaksi supaya
  // atomik: kalau update gagal, baris jadwal lama tidak ikut hilang.
  const row = await prisma.$transaction(async (tx) => {
    await tx.tbl_event_jadwal.deleteMany({ where: { event_id: id } })
    return tx.tbl_event.update({
      where: { id_event: id },
      data: {
        ...toEventRowData(input),
        ...stampUpdatedBy(actor),
        jadwal: { create: toJadwalCreateData(input.jadwal) },
      },
      include: EVENT_ADMIN_INCLUDE,
    })
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: row.id_event,
    deskripsi: `${actor.nama} mengubah event "${row.judul}".`,
    dataLama: before,
    dataBaru: input,
  })

  // Gambar banner lama yang diganti/dihapus -> jadi sampah di Storage.
  if (before.gambar && before.gambar !== input.gambar) {
    await removeEventImageIfOwned(before.gambar)
  }

  return toEventAdmin(row)
}

export async function deleteEvent(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_event.findUniqueOrThrow({ where: { id_event: id } })

  // onDelete: Cascade di tbl_event_jadwal -> baris rundown ikut terhapus otomatis.
  await prisma.tbl_event.delete({ where: { id_event: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus event "${before.judul}".`,
    dataLama: before,
  })

  await removeEventImageIfOwned(before.gambar)
}