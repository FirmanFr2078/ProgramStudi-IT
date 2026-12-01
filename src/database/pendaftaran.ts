import "server-only"

import type { Prisma } from "@generated/client"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import {
  type JalurAdmin,
  type JalurAttribution,
  type JalurInput,
  type LangkahAdmin,
  type LangkahInput,
} from "@/types"

const ENTITY_JALUR = "tbl_jalur_pendaftaran"
const ENTITY_LANGKAH = "tbl_langkah_pendaftaran"

// ============================================================
// JALUR -- INCLUDE & MAPPER
// ============================================================

const JALUR_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true } },
  updated_by: { select: { id_profile: true, nama: true } },
} satisfies Prisma.tbl_jalur_pendaftaranInclude

type JalurRow = Prisma.tbl_jalur_pendaftaranGetPayload<{ include: typeof JALUR_ADMIN_INCLUDE }>

function toAttribution(row: { id_profile: string; nama: string } | null): JalurAttribution {
  return row ? { id: row.id_profile, nama: row.nama } : null
}

function toJalurAdmin(row: JalurRow): JalurAdmin {
  return {
    id: String(row.id_jalur),
    nama: row.nama,
    deskripsi: row.deskripsi,
    syarat: row.syarat,
    tautanDaftar: row.tautan_daftar,
    tampilPublik: row.tampil_publik,
    urutan: row.urutan,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

function toJalurRowData(input: JalurInput) {
  return {
    nama: input.nama,
    deskripsi: input.deskripsi,
    syarat: input.syarat,
    tautan_daftar: input.tautanDaftar,
    tampil_publik: input.tampilPublik,
    urutan: input.urutan,
  }
}

// ============================================================
// JALUR -- QUERY & MUTASI
// ============================================================

export async function listJalurAdmin(): Promise<JalurAdmin[]> {
  const rows = await prisma.tbl_jalur_pendaftaran.findMany({
    include: JALUR_ADMIN_INCLUDE,
    orderBy: [{ urutan: "asc" }, { id_jalur: "asc" }],
  })
  return rows.map(toJalurAdmin)
}

export async function getJalurByIdAdmin(id: bigint): Promise<JalurAdmin | null> {
  const row = await prisma.tbl_jalur_pendaftaran.findUnique({
    where: { id_jalur: id },
    include: JALUR_ADMIN_INCLUDE,
  })
  return row ? toJalurAdmin(row) : null
}

export async function createJalur(input: JalurInput, actor: Actor): Promise<JalurAdmin> {
  const row = await prisma.tbl_jalur_pendaftaran.create({
    data: {
      ...toJalurRowData(input),
      ...stampCreatedBy(actor),
    },
    include: JALUR_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY_JALUR,
    entityId: row.id_jalur,
    deskripsi: `${actor.nama} membuat jalur pendaftaran "${row.nama}".`,
    dataBaru: input,
  })

  return toJalurAdmin(row)
}

export async function updateJalur(id: bigint, input: JalurInput, actor: Actor): Promise<JalurAdmin> {
  const before = await prisma.tbl_jalur_pendaftaran.findUniqueOrThrow({ where: { id_jalur: id } })

  const row = await prisma.tbl_jalur_pendaftaran.update({
    where: { id_jalur: id },
    data: {
      ...toJalurRowData(input),
      ...stampUpdatedBy(actor),
    },
    include: JALUR_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY_JALUR,
    entityId: row.id_jalur,
    deskripsi: `${actor.nama} mengubah jalur pendaftaran "${row.nama}".`,
    dataLama: before,
    dataBaru: input,
  })

  return toJalurAdmin(row)
}

export async function deleteJalur(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_jalur_pendaftaran.findUniqueOrThrow({ where: { id_jalur: id } })

  await prisma.tbl_jalur_pendaftaran.delete({ where: { id_jalur: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY_JALUR,
    entityId: id,
    deskripsi: `${actor.nama} menghapus jalur pendaftaran "${before.nama}".`,
    dataLama: before,
  })
}

// ============================================================
// TAHAPAN -- MAPPER
// (tanpa include/audit -- tbl_langkah_pendaftaran memang sengaja polos)
// ============================================================

type LangkahRow = { id_langkah: bigint; judul: string; deskripsi: string; urutan: number }

function toLangkahAdmin(row: LangkahRow): LangkahAdmin {
  return {
    id: String(row.id_langkah),
    judul: row.judul,
    deskripsi: row.deskripsi,
    urutan: row.urutan,
  }
}

// ============================================================
// TAHAPAN -- QUERY & MUTASI
// ============================================================

export async function listLangkahAdmin(): Promise<LangkahAdmin[]> {
  const rows = await prisma.tbl_langkah_pendaftaran.findMany({
    orderBy: [{ urutan: "asc" }, { id_langkah: "asc" }],
  })
  return rows.map(toLangkahAdmin)
}

export async function createLangkah(input: LangkahInput, actor: Actor): Promise<LangkahAdmin> {
  const row = await prisma.tbl_langkah_pendaftaran.create({
    data: {
      judul: input.judul,
      deskripsi: input.deskripsi,
      urutan: input.urutan,
    },
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY_LANGKAH,
    entityId: row.id_langkah,
    deskripsi: `${actor.nama} menambah tahapan pendaftaran "${row.judul}".`,
    dataBaru: input,
  })

  return toLangkahAdmin(row)
}

export async function updateLangkah(id: bigint, input: LangkahInput, actor: Actor): Promise<LangkahAdmin> {
  const before = await prisma.tbl_langkah_pendaftaran.findUniqueOrThrow({ where: { id_langkah: id } })

  const row = await prisma.tbl_langkah_pendaftaran.update({
    where: { id_langkah: id },
    data: {
      judul: input.judul,
      deskripsi: input.deskripsi,
      urutan: input.urutan,
    },
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY_LANGKAH,
    entityId: row.id_langkah,
    deskripsi: `${actor.nama} mengubah tahapan pendaftaran "${row.judul}".`,
    dataLama: before,
    dataBaru: input,
  })

  return toLangkahAdmin(row)
}

export async function deleteLangkah(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_langkah_pendaftaran.findUniqueOrThrow({ where: { id_langkah: id } })

  await prisma.tbl_langkah_pendaftaran.delete({ where: { id_langkah: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY_LANGKAH,
    entityId: id,
    deskripsi: `${actor.nama} menghapus tahapan pendaftaran "${before.judul}".`,
    dataLama: before,
  })
}