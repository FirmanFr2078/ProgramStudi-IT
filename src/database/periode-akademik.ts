import "server-only"

import type { Prisma } from "@generated/client"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import type { PeriodeAkademikAdmin, PeriodeAkademikInput } from "@/types"

const ENTITY = "tbl_periode_akademik"

/** Dipakai saat admin coba hapus periode yang masih punya jadwal/tanggal penting. */
export class PeriodeAkademikInUseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "PeriodeAkademikInUseError"
  }
}

const PERIODE_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true, foto: true } },
  updated_by: { select: { id_profile: true, nama: true, foto: true } },
} satisfies Prisma.tbl_periode_akademikInclude

type PeriodeRow = Prisma.tbl_periode_akademikGetPayload<{ include: typeof PERIODE_ADMIN_INCLUDE }>

function toAttribution(row: { id_profile: string; nama: string; foto: string | null } | null) {
  return row ? { id: row.id_profile, nama: row.nama, foto: row.foto } : null
}

function toPeriodeAkademikAdmin(row: PeriodeRow): PeriodeAkademikAdmin {
  return {
    id: String(row.id_periode),
    tahunAjaran: row.tahun_ajaran,
    semester: row.semester,
    aktif: row.aktif,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

function toRowData(input: PeriodeAkademikInput) {
  return {
    tahun_ajaran: input.tahunAjaran,
    semester: input.semester,
  }
}

// ============================================================
// QUERY
// ============================================================

export async function listPeriodeAkademikAdmin(): Promise<PeriodeAkademikAdmin[]> {
  const rows = await prisma.tbl_periode_akademik.findMany({
    include: PERIODE_ADMIN_INCLUDE,
    // "Ganjil" < "Genap" secara alfabet kebetulan sama urutan kronologisnya dalam 1 tahun ajaran.
    orderBy: [{ tahun_ajaran: "desc" }, { semester: "asc" }],
  })
  return rows.map(toPeriodeAkademikAdmin)
}

export async function getPeriodeAkademikByIdAdmin(id: bigint): Promise<PeriodeAkademikAdmin | null> {
  const row = await prisma.tbl_periode_akademik.findUnique({
    where: { id_periode: id },
    include: PERIODE_ADMIN_INCLUDE,
  })
  return row ? toPeriodeAkademikAdmin(row) : null
}

/**
 * Dipakai modul lain (Jadwal, Kalender) buat tahu periode mana yang
 * ditampilkan default kalau klien tidak memilih periode secara eksplisit.
 */
export async function getPeriodeAkademikAktifId(): Promise<string | null> {
  const row = await prisma.tbl_periode_akademik.findFirst({
    where: { aktif: true },
    select: { id_periode: true },
  })
  return row ? String(row.id_periode) : null
}

// ============================================================
// MUTASI
// ============================================================

export async function createPeriodeAkademik(input: PeriodeAkademikInput, actor: Actor): Promise<PeriodeAkademikAdmin> {
  const row = await prisma.tbl_periode_akademik.create({
    data: { ...toRowData(input), ...stampCreatedBy(actor) },
    include: PERIODE_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_periode,
    deskripsi: `${actor.nama} menambahkan periode akademik "${row.tahun_ajaran} ${row.semester}".`,
    dataBaru: input,
  })

  return toPeriodeAkademikAdmin(row)
}

export async function updatePeriodeAkademik(
  id: bigint,
  input: PeriodeAkademikInput,
  actor: Actor,
): Promise<PeriodeAkademikAdmin> {
  const before = await prisma.tbl_periode_akademik.findUniqueOrThrow({ where: { id_periode: id } })

  const row = await prisma.tbl_periode_akademik.update({
    where: { id_periode: id },
    data: { ...toRowData(input), ...stampUpdatedBy(actor) },
    include: PERIODE_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: row.id_periode,
    deskripsi: `${actor.nama} mengubah periode akademik "${before.tahun_ajaran} ${before.semester}".`,
    dataLama: before,
    dataBaru: input,
  })

  return toPeriodeAkademikAdmin(row)
}

/**
 * Jadikan 1 periode sebagai "aktif" (default yang ditampilkan landing), dan
 * matikan status aktif periode lain. Dibungkus transaksi supaya ga pernah
 * ada 2 periode aktif bersamaan walau ada 2 request tabrakan.
 */
export async function aktifkanPeriodeAkademik(id: bigint, actor: Actor): Promise<PeriodeAkademikAdmin> {
  const target = await prisma.tbl_periode_akademik.findUniqueOrThrow({ where: { id_periode: id } })

  await prisma.$transaction([
    prisma.tbl_periode_akademik.updateMany({
      where: { aktif: true, NOT: { id_periode: id } },
      data: { aktif: false },
    }),
    prisma.tbl_periode_akademik.update({
      where: { id_periode: id },
      data: { aktif: true, ...stampUpdatedBy(actor) },
    }),
  ])

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menjadikan "${target.tahun_ajaran} ${target.semester}" sebagai periode aktif.`,
  })

  return getPeriodeAkademikByIdAdmin(id) as Promise<PeriodeAkademikAdmin>
}

export async function deletePeriodeAkademik(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_periode_akademik.findUniqueOrThrow({ where: { id_periode: id } })

  // Jadwal/tanggal_penting pakai onDelete: Restrict ke periode -- dicek
  // duluan di sini biar error-nya jelas, bukan nunggu Prisma lempar P2003 mentah.
  const [jumlahJadwal, jumlahTanggalPenting] = await Promise.all([
    prisma.tbl_jadwal.count({ where: { periode_id: id } }),
    prisma.tbl_tanggal_penting.count({ where: { periode_id: id } }),
  ])

  if (jumlahJadwal > 0 || jumlahTanggalPenting > 0) {
    throw new PeriodeAkademikInUseError(
      `Periode "${before.tahun_ajaran} ${before.semester}" masih punya ${jumlahJadwal} baris jadwal dan ${jumlahTanggalPenting} tanggal penting. Hapus/pindahkan data itu dulu sebelum menghapus periodenya.`,
    )
  }

  await prisma.tbl_periode_akademik.delete({ where: { id_periode: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus periode akademik "${before.tahun_ajaran} ${before.semester}".`,
    dataLama: before,
  })
}