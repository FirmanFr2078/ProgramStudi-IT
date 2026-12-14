import "server-only"

import type { Prisma } from "@generated/client"
import { z } from "zod"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import { getPublicUrl } from "@/lib/storage"
import {
  anggotaSchema,
  luaranSchema,
  type AnggotaPeneliti,
  type JenisRiset,
  type LuaranItem,
  type RisetAdmin,
  type RisetAttribution,
  type RisetInput,
} from "@/types"

const ENTITY = "tbl_riset"

function resolveFoto(value: string | null): string | null {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  return getPublicUrl("images", value) ?? value
}

const RISET_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true, foto: true } },
  updated_by: { select: { id_profile: true, nama: true, foto: true } },
} satisfies Prisma.tbl_risetInclude

type RisetRow = Prisma.tbl_risetGetPayload<{ include: typeof RISET_ADMIN_INCLUDE }>

function toAttribution(
  row: { id_profile: string; nama: string; foto: string | null } | null,
): RisetAttribution {
  return row ? { id: row.id_profile, nama: row.nama, foto: resolveFoto(row.foto) } : null
}

/**
 * Kolom `anggota`/`luaran` disimpan sebagai Json -- dibaca ulang lewat skema
 * Zod yang sama dengan validasi input, supaya bentuknya konsisten dan kalau
 * suatu saat ada data lama/tidak terduga di database, dashboard tidak error,
 * cukup dianggap daftar kosong.
 */
function parseAnggota(value: Prisma.JsonValue): AnggotaPeneliti[] {
  const parsed = z.array(anggotaSchema).safeParse(value)
  return parsed.success ? parsed.data : []
}

function parseLuaran(value: Prisma.JsonValue): LuaranItem[] {
  const parsed = z.array(luaranSchema).safeParse(value)
  return parsed.success ? parsed.data : []
}

function toRisetAdmin(row: RisetRow): RisetAdmin {
  return {
    id: String(row.id_riset),
    jenis: row.jenis,
    judul: row.judul,
    publikasi: row.publikasi,
    indeksasi: row.indeksasi,
    skema: row.skema,
    ketua: row.ketua,
    anggota: parseAnggota(row.anggota),
    tahun: row.tahun,
    sumberDana: row.sumber_dana,
    luaran: parseLuaran(row.luaran),
    tampilPublik: row.tampil_publik,
    urutan: row.urutan,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

function toRisetRowData(input: RisetInput) {
  return {
    judul: input.judul,
    publikasi: input.publikasi,
    indeksasi: input.indeksasi,
    skema: input.skema,
    ketua: input.ketua,
    anggota: input.anggota as Prisma.InputJsonValue,
    tahun: input.tahun,
    sumber_dana: input.sumberDana,
    luaran: input.luaran as Prisma.InputJsonValue,
    tampil_publik: input.tampilPublik,
  }
}

export async function listRisetAdmin(jenis: JenisRiset): Promise<RisetAdmin[]> {
  const rows = await prisma.tbl_riset.findMany({
    where: { jenis },
    include: RISET_ADMIN_INCLUDE,
    orderBy: [{ urutan: "asc" }, { id_riset: "asc" }],
  })
  return rows.map(toRisetAdmin)
}

/** `jenis` jadi filter -- id milik jenis lain dianggap tidak ketemu (bukan 403, biar konsisten 404). */
export async function getRisetByIdAdmin(id: bigint, jenis: JenisRiset): Promise<RisetAdmin | null> {
  const row = await prisma.tbl_riset.findFirst({
    where: { id_riset: id, jenis },
    include: RISET_ADMIN_INCLUDE,
  })
  return row ? toRisetAdmin(row) : null
}

export async function createRiset(
  jenis: JenisRiset,
  input: RisetInput,
  actor: Actor,
): Promise<RisetAdmin> {
  const terakhir = await prisma.tbl_riset.aggregate({
    where: { jenis },
    _max: { urutan: true },
  })

  const row = await prisma.tbl_riset.create({
    data: {
      jenis,
      ...toRisetRowData(input),
      urutan: (terakhir._max.urutan ?? -1) + 1,
      ...stampCreatedBy(actor),
    },
    include: RISET_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_riset,
    deskripsi: `${actor.nama} menambah data ${jenis.toLowerCase()} "${row.judul}".`,
    dataBaru: input,
  })

  return toRisetAdmin(row)
}

/** Panggil getRisetByIdAdmin(id, jenis) dulu di route utk pastikan jenis cocok sebelum ini dipanggil. */
export async function updateRiset(id: bigint, input: RisetInput, actor: Actor): Promise<RisetAdmin> {
  const before = await prisma.tbl_riset.findUniqueOrThrow({ where: { id_riset: id } })

  const row = await prisma.tbl_riset.update({
    where: { id_riset: id },
    data: {
      ...toRisetRowData(input),
      ...stampUpdatedBy(actor),
    },
    include: RISET_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: row.id_riset,
    deskripsi: `${actor.nama} mengubah data ${before.jenis.toLowerCase()} "${row.judul}".`,
    dataLama: before,
    dataBaru: input,
  })

  return toRisetAdmin(row)
}

/** Sama seperti updateRiset -- pastikan jenis sudah dicek di route sebelum panggil ini. */
export async function deleteRiset(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_riset.findUniqueOrThrow({ where: { id_riset: id } })

  await prisma.tbl_riset.delete({ where: { id_riset: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus data ${before.jenis.toLowerCase()} "${before.judul}".`,
    dataLama: before,
  })
}

/** Dilempar kalau ada id di `orderedIds` yang ternyata bukan milik `jenis` ini. */
export class RisetJenisMismatchError extends Error {}

/**
 * `orderedIds` = daftar id SETELAH di-drag di client; urutan array = urutan
 * tampil baru. Divalidasi dulu semua id memang milik `jenis` ini, supaya drag
 * di halaman Penelitian nggak bisa dipakai diam-diam mengubah urutan data
 * Pengabdian (beda jenis, walau satu tabel).
 */
export async function reorderRiset(
  jenis: JenisRiset,
  orderedIds: bigint[],
  actor: Actor,
): Promise<void> {
  const milikJenisIni = await prisma.tbl_riset.findMany({
    where: { jenis, id_riset: { in: orderedIds } },
    select: { id_riset: true },
  })

  if (milikJenisIni.length !== orderedIds.length) {
    throw new RisetJenisMismatchError("Ada id yang bukan milik jenis riset ini.")
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.tbl_riset.update({ where: { id_riset: id }, data: { urutan: index } }),
    ),
  )

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: "bulk",
    deskripsi: `${actor.nama} mengubah urutan tampil ${jenis.toLowerCase()} (${orderedIds.length} data).`,
    dataBaru: { urutan: orderedIds.map(String) },
  })
}