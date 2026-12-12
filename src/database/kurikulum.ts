import "server-only"

import type { Prisma } from "@generated/client"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import type { KurikulumAdmin, KurikulumInput, MataKuliahAdmin } from "@/types"

const ENTITY = "tbl_kurikulum"

const KURIKULUM_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true, foto: true } },
  updated_by: { select: { id_profile: true, nama: true, foto: true } },
  mata_kuliah: { orderBy: [{ semester: "asc" }, { kode: "asc" }] },
} satisfies Prisma.tbl_kurikulumInclude

type KurikulumRow = Prisma.tbl_kurikulumGetPayload<{ include: typeof KURIKULUM_ADMIN_INCLUDE }>
type MataKuliahRow = KurikulumRow["mata_kuliah"][number]

function toAttribution(row: { id_profile: string; nama: string; foto: string | null } | null) {
  return row ? { id: row.id_profile, nama: row.nama, foto: row.foto } : null
}

function toMataKuliahAdmin(row: MataKuliahRow): MataKuliahAdmin {
  return {
    id: String(row.id_mata_kuliah),
    kode: row.kode,
    nama: row.nama,
    sks: row.sks,
    jenis: row.jenis,
    semester: row.semester,
  }
}

function toKurikulumAdmin(row: KurikulumRow): KurikulumAdmin {
  return {
    id: String(row.id_kurikulum),
    nama: row.nama,
    angkatanMulai: row.angkatan_mulai,
    angkatanSelesai: row.angkatan_selesai,
    mataKuliah: row.mata_kuliah.map(toMataKuliahAdmin),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

function toKurikulumRowData(input: KurikulumInput) {
  return {
    nama: input.nama,
    angkatan_mulai: input.angkatanMulai,
    angkatan_selesai: input.angkatanSelesai,
  }
}

// ============================================================
// QUERY
// ============================================================

export async function listKurikulumAdmin(): Promise<KurikulumAdmin[]> {
  const rows = await prisma.tbl_kurikulum.findMany({
    include: KURIKULUM_ADMIN_INCLUDE,
    orderBy: { angkatan_mulai: "desc" },
  })
  return rows.map(toKurikulumAdmin)
}

export async function getKurikulumByIdAdmin(id: bigint): Promise<KurikulumAdmin | null> {
  const row = await prisma.tbl_kurikulum.findUnique({
    where: { id_kurikulum: id },
    include: KURIKULUM_ADMIN_INCLUDE,
  })
  return row ? toKurikulumAdmin(row) : null
}

// ============================================================
// MUTASI
// ============================================================

export async function createKurikulum(input: KurikulumInput, actor: Actor): Promise<KurikulumAdmin> {
  const row = await prisma.tbl_kurikulum.create({
    data: {
      ...toKurikulumRowData(input),
      ...stampCreatedBy(actor),
      mata_kuliah: {
        create: input.mataKuliah.map((mk) => ({
          kode: mk.kode,
          nama: mk.nama,
          sks: mk.sks,
          jenis: mk.jenis,
          semester: mk.semester,
        })),
      },
    },
    include: KURIKULUM_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_kurikulum,
    deskripsi: `${actor.nama} menambahkan kurikulum "${row.nama}" (${row.mata_kuliah.length} mata kuliah).`,
    dataBaru: input,
  })

  return toKurikulumAdmin(row)
}

/**
 * Mata kuliah di-diff berdasarkan `id`, BUKAN hapus-semua-buat-ulang seperti
 * pola Agenda+Jadwal. Alasannya: tbl_jadwal.mata_kuliah_id adalah FK NYATA ke
 * baris ini (onDelete: SetNull) -- kalau tiap update menghapus+membuat ulang
 * semua baris, SETIAP jadwal yang pernah nempel ke mata kuliah itu bakal
 * ke-SetNull walau mata kuliahnya sendiri nggak berubah. Baris yang masih ada
 * `id`-nya di-update di tempat (id dipertahankan), baris baru dibuat, baris
 * yang hilang dari input baru dihapus (ini yang memang boleh men-SetNull
 * jadwal terkait -- snapshot nama/sks di jadwal tetap menjaga tampilannya).
 */
export async function updateKurikulum(id: bigint, input: KurikulumInput, actor: Actor): Promise<KurikulumAdmin> {
  const before = await prisma.tbl_kurikulum.findUniqueOrThrow({
    where: { id_kurikulum: id },
    include: { mata_kuliah: true },
  })

  await prisma.$transaction(async (tx) => {
    await tx.tbl_kurikulum.update({
      where: { id_kurikulum: id },
      data: { ...toKurikulumRowData(input), ...stampUpdatedBy(actor) },
    })

    const existingById = new Map(before.mata_kuliah.map((row) => [String(row.id_mata_kuliah), row]))
    const keptIds = new Set<string>()

    for (const mk of input.mataKuliah) {
      const existing = mk.id ? existingById.get(mk.id) : undefined

      if (existing) {
        keptIds.add(String(existing.id_mata_kuliah))
        await tx.tbl_mata_kuliah.update({
          where: { id_mata_kuliah: existing.id_mata_kuliah },
          data: { kode: mk.kode, nama: mk.nama, sks: mk.sks, jenis: mk.jenis, semester: mk.semester },
        })
      } else {
        await tx.tbl_mata_kuliah.create({
          data: { kurikulum_id: id, kode: mk.kode, nama: mk.nama, sks: mk.sks, jenis: mk.jenis, semester: mk.semester },
        })
      }
    }

    const removedIds = before.mata_kuliah
      .filter((row) => !keptIds.has(String(row.id_mata_kuliah)))
      .map((row) => row.id_mata_kuliah)

    if (removedIds.length > 0) {
      await tx.tbl_mata_kuliah.deleteMany({ where: { id_mata_kuliah: { in: removedIds } } })
    }
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} mengubah kurikulum "${before.nama}".`,
    dataLama: before,
    dataBaru: input,
  })

  return getKurikulumByIdAdmin(id) as Promise<KurikulumAdmin>
}

export async function deleteKurikulum(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_kurikulum.findUniqueOrThrow({ where: { id_kurikulum: id } })

  // tbl_mata_kuliah -> tbl_kurikulum pakai onDelete: Restrict, jadi baris mata
  // kuliah harus dihapus duluan di sini sebelum kurikulumnya sendiri bisa
  // dihapus. Jadwal yang masih pakai mata kuliah ini otomatis SetNull (lihat
  // catatan di updateKurikulum), dokumen ikut cascade lewat FK kurikulum_id.
  await prisma.$transaction([
    prisma.tbl_mata_kuliah.deleteMany({ where: { kurikulum_id: id } }),
    prisma.tbl_kurikulum.delete({ where: { id_kurikulum: id } }),
  ])

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus kurikulum "${before.nama}".`,
    dataLama: before,
  })
}