import "server-only"

import type { Prisma } from "@generated/client"
import { UnitKerja as PrismaUnitKerja } from "@generated/enums"
import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import { deleteFile, getPublicUrl } from "@/lib/storage"
import { TENDIK_FOTO_FOLDER } from "@/types"
import type { TendikAdmin, TendikInput, UnitKerja } from "@/types"

const ENTITY = "tbl_tendik"

const TENDIK_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true, foto: true } },
  updated_by: { select: { id_profile: true, nama: true, foto: true } },
} satisfies Prisma.tbl_tendikInclude

type TendikRow = Prisma.tbl_tendikGetPayload<{ include: typeof TENDIK_ADMIN_INCLUDE }>

// ============================================================
// ENUM PRISMA <-> LABEL
// Sama seperti JABATAN_TO_LABEL di src/database/dosen.ts: Prisma mengembalikan
// "TataUsaha" (tanpa spasi); @map di schema cuma mengubah nilai di kolom database.
// ============================================================

export const UNIT_KERJA_TO_LABEL: Record<PrismaUnitKerja, UnitKerja> = {
  TataUsaha: "Tata Usaha",
  LayananAkademik: "Layanan Akademik",
  Laboratorium: "Laboratorium",
  Perpustakaan: "Perpustakaan",
  KeuanganUmum: "Keuangan dan Umum",
}

const LABEL_TO_UNIT_KERJA = Object.fromEntries(
  Object.entries(UNIT_KERJA_TO_LABEL).map(([enumValue, label]) => [label, enumValue]),
) as Record<UnitKerja, PrismaUnitKerja>

// ============================================================
// ERROR KONFLIK (slug / email sudah dipakai)
// ============================================================

export class TendikConflictError extends Error {
  constructor(public readonly errors: Record<string, string[]>) {
    super("Ada data tendik lain yang memakai nilai unik yang sama.")
    this.name = "TendikConflictError"
  }
}

async function assertUnique(input: TendikInput, excludeId?: bigint) {
  const rows = await prisma.tbl_tendik.findMany({
    where: {
      OR: [{ slug: input.slug }, { email: input.email }],
      ...(excludeId !== undefined ? { NOT: { id_tendik: excludeId } } : {}),
    },
    select: { slug: true, email: true },
  })

  const errors: Record<string, string[]> = {}
  for (const row of rows) {
    if (row.slug === input.slug) errors.slug = ["Slug sudah dipakai tendik lain."]
    if (row.email === input.email) errors.email = ["Email sudah dipakai tendik lain."]
  }

  if (Object.keys(errors).length > 0) throw new TendikConflictError(errors)
}

// ============================================================
// FOTO
// ============================================================

function resolveFoto(value: string | null): string | null {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  return getPublicUrl("images", value) ?? value
}

/** Hapus file lama dari Storage, hanya kalau memang file milik folder tendik. Best-effort. */
async function removeFotoIfOwned(path: string | null | undefined) {
  if (!path || !path.startsWith(`${TENDIK_FOTO_FOLDER}/`)) return
  try {
    await deleteFile("images", path)
  } catch (error) {
    console.error("[TENDIK_FOTO_CLEANUP]", error)
  }
}

/** Dipakai endpoint upload DELETE: file yang sudah dipakai baris tendik tidak boleh dihapus. */
export async function isTendikFotoInUse(path: string): Promise<boolean> {
  return (await prisma.tbl_tendik.count({ where: { foto: path } })) > 0
}

// ============================================================
// MAPPING
// ============================================================

function toRowData(input: TendikInput) {
  return {
    slug: input.slug,
    nama: input.nama,
    jabatan: input.jabatan,
    unit_kerja: LABEL_TO_UNIT_KERJA[input.unitKerja],
    tugas: input.tugas,
    lokasi: input.lokasi,
    jam_layanan: input.jamLayanan,
    pendidikan: input.pendidikan,
    email: input.email,
    telepon: input.telepon,
    foto: input.foto,
  }
}

function toTendikAdmin(row: TendikRow): TendikAdmin {
  return {
    id: String(row.id_tendik),
    slug: row.slug,
    nama: row.nama,
    jabatan: row.jabatan,
    unitKerja: UNIT_KERJA_TO_LABEL[row.unit_kerja],
    tugas: row.tugas,
    lokasi: row.lokasi,
    jamLayanan: row.jam_layanan,
    pendidikan: row.pendidikan,
    email: row.email,
    telepon: row.telepon,
    foto: resolveFoto(row.foto),
    fotoPath: row.foto,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: row.created_by
      ? {
          id: row.created_by.id_profile,
          nama: row.created_by.nama,
          foto: resolveFoto(row.created_by.foto),
        }
      : null,
    updatedBy: row.updated_by
      ? {
          id: row.updated_by.id_profile,
          nama: row.updated_by.nama,
          foto: resolveFoto(row.updated_by.foto),
        }
      : null,
  }
}

// ============================================================
// QUERY & MUTASI
// ============================================================

export async function listTendikAdmin(): Promise<TendikAdmin[]> {
  const rows = await prisma.tbl_tendik.findMany({
    include: TENDIK_ADMIN_INCLUDE,
    orderBy: { nama: "asc" },
  })
  return rows.map(toTendikAdmin)
}

export async function getTendikByIdAdmin(id: bigint): Promise<TendikAdmin | null> {
  const row = await prisma.tbl_tendik.findUnique({
    where: { id_tendik: id },
    include: TENDIK_ADMIN_INCLUDE,
  })
  return row ? toTendikAdmin(row) : null
}

export async function createTendik(input: TendikInput, actor: Actor): Promise<TendikAdmin> {
  await assertUnique(input)

  const row = await prisma.tbl_tendik.create({
    data: { ...toRowData(input), ...stampCreatedBy(actor) },
    include: TENDIK_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_tendik,
    deskripsi: `${actor.nama} menambahkan tendik "${row.nama}".`,
    dataBaru: input,
  })

  return toTendikAdmin(row)
}

export async function updateTendik(
  id: bigint,
  input: TendikInput,
  actor: Actor,
): Promise<TendikAdmin> {
  const before = await prisma.tbl_tendik.findUniqueOrThrow({ where: { id_tendik: id } })
  await assertUnique(input, id)

  const row = await prisma.tbl_tendik.update({
    where: { id_tendik: id },
    data: { ...toRowData(input), ...stampUpdatedBy(actor) },
    include: TENDIK_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: row.id_tendik,
    deskripsi: `${actor.nama} mengubah data tendik "${row.nama}".`,
    dataLama: before,
    dataBaru: input,
  })

  // Foto diganti atau dihapus -> file lama jadi sampah di Storage.
  if (before.foto && before.foto !== input.foto) {
    await removeFotoIfOwned(before.foto)
  }

  return toTendikAdmin(row)
}

export async function deleteTendik(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_tendik.findUniqueOrThrow({ where: { id_tendik: id } })
  await prisma.tbl_tendik.delete({ where: { id_tendik: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus data tendik "${before.nama}".`,
    dataLama: before,
  })

  await removeFotoIfOwned(before.foto)
}