import "server-only"

import type { Prisma } from "@generated/client"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import type { JadwalAdmin, JadwalInput } from "@/types"

const ENTITY = "tbl_jadwal"

/** Dilempar kalau periode/mata kuliah/dosen yang dipilih di form ternyata sudah tidak ada. */
export class JadwalReferensiError extends Error {
  constructor(public readonly errors: Record<string, string[]>) {
    super("Ada referensi (periode/mata kuliah/dosen) yang sudah tidak valid.")
    this.name = "JadwalReferensiError"
  }
}

const JADWAL_ADMIN_INCLUDE = {
  mata_kuliah: { select: { kode: true, kurikulum: { select: { nama: true } } } },
  created_by: { select: { id_profile: true, nama: true, foto: true } },
  updated_by: { select: { id_profile: true, nama: true, foto: true } },
} satisfies Prisma.tbl_jadwalInclude

type JadwalRow = Prisma.tbl_jadwalGetPayload<{ include: typeof JADWAL_ADMIN_INCLUDE }>

function toAttribution(row: { id_profile: string; nama: string; foto: string | null } | null) {
  return row ? { id: row.id_profile, nama: row.nama, foto: row.foto } : null
}

function toJadwalAdmin(row: JadwalRow): JadwalAdmin {
  return {
    id: String(row.id_jadwal),
    periodeId: String(row.periode_id),
    hari: row.hari,
    jamMulai: row.jam_mulai,
    jamSelesai: row.jam_selesai,
    mataKuliahId: row.mata_kuliah_id !== null ? String(row.mata_kuliah_id) : null,
    mataKuliahKode: row.mata_kuliah?.kode ?? null,
    mataKuliahNama: row.mata_kuliah_nama,
    mataKuliahKurikulumNama: row.mata_kuliah?.kurikulum.nama ?? null,
    sks: row.sks,
    kelas: row.kelas,
    dosenId: row.dosen_id !== null ? String(row.dosen_id) : null,
    dosenNama: row.dosen_nama,
    ruang: row.ruang,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

/**
 * Nama/SKS mata kuliah dan nama dosen diresolve DI SINI dari tabel
 * induknya -- bukan dipercaya mentah dari client -- supaya snapshot yang
 * tersimpan selalu konsisten dengan data aslinya saat baris jadwal
 * dibuat/diubah. Client cuma kirim id, bukan nama/sks.
 */
async function resolveReferensi(input: JadwalInput) {
  const periodeId = BigInt(input.periodeId)
  const mataKuliahId = BigInt(input.mataKuliahId)
  const dosenId = input.dosenId ? BigInt(input.dosenId) : null

  const [periode, mataKuliah, dosen] = await Promise.all([
    prisma.tbl_periode_akademik.findUnique({ where: { id_periode: periodeId }, select: { id_periode: true } }),
    prisma.tbl_mata_kuliah.findUnique({
      where: { id_mata_kuliah: mataKuliahId },
      select: { nama: true, sks: true, kurikulum: { select: { nama: true } } },
    }),
    dosenId
      ? prisma.tbl_dosen.findUnique({ where: { id_dosen: dosenId }, select: { nama: true } })
      : Promise.resolve(null),
  ])

  const errors: Record<string, string[]> = {}
  if (!periode) errors.periodeId = ["Periode akademik yang dipilih sudah tidak ada."]
  if (!mataKuliah) errors.mataKuliahId = ["Mata kuliah yang dipilih sudah tidak ada."]
  if (dosenId && !dosen) errors.dosenId = ["Dosen yang dipilih sudah tidak ada."]

  if (Object.keys(errors).length > 0) throw new JadwalReferensiError(errors)

  // Prioritas: FK dosen (kalau dipilih) > nama manual (teks bebas, dosen
  // lintas fakultas/prodi yang belum terdaftar di tbl_dosen) > tanpa dosen.
  const dosenNama = dosen?.nama ?? (input.dosenNamaManual ? input.dosenNamaManual : null)

  return {
    periodeId,
    mataKuliahId,
    mataKuliahNama: mataKuliah!.nama,
    mataKuliahKurikulumNama: mataKuliah!.kurikulum.nama,
    sks: mataKuliah!.sks,
    dosenId,
    dosenNama,
  }
}

function toRowData(resolved: Awaited<ReturnType<typeof resolveReferensi>>, input: JadwalInput) {
  return {
    periode_id: resolved.periodeId,
    hari: input.hari,
    jam_mulai: input.jamMulai,
    jam_selesai: input.jamSelesai,
    mata_kuliah_id: resolved.mataKuliahId,
    mata_kuliah_nama: resolved.mataKuliahNama,
    sks: resolved.sks,
    kelas: input.kelas,
    dosen_id: resolved.dosenId,
    dosen_nama: resolved.dosenNama,
    ruang: input.ruang,
  }
}

// ============================================================
// QUERY
// ============================================================

/** periodeId null = tanpa filter (mode "Semua periode" di dashboard). */
export async function listJadwalAdmin(periodeId: bigint | null): Promise<JadwalAdmin[]> {
  const rows = await prisma.tbl_jadwal.findMany({
    where: periodeId !== null ? { periode_id: periodeId } : {},
    include: JADWAL_ADMIN_INCLUDE,
    // Urutan enum Hari di schema.prisma SUDAH Senin..Jumat -- asc di sini otomatis benar.
    orderBy:
      periodeId !== null
        ? [{ hari: "asc" }, { jam_mulai: "asc" }, { kelas: "asc" }]
        : [{ periode_id: "desc" }, { hari: "asc" }, { jam_mulai: "asc" }, { kelas: "asc" }],
  })
  return rows.map(toJadwalAdmin)
}

export async function getJadwalByIdAdmin(id: bigint): Promise<JadwalAdmin | null> {
  const row = await prisma.tbl_jadwal.findUnique({ where: { id_jadwal: id }, include: JADWAL_ADMIN_INCLUDE })
  return row ? toJadwalAdmin(row) : null
}

// ============================================================
// MUTASI
// ============================================================

export async function createJadwal(input: JadwalInput, actor: Actor): Promise<JadwalAdmin> {
  const resolved = await resolveReferensi(input)

  const row = await prisma.tbl_jadwal.create({
    data: { ...toRowData(resolved, input), ...stampCreatedBy(actor) },
    include: JADWAL_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_jadwal,
    deskripsi: `${actor.nama} menambahkan jadwal "${row.mata_kuliah_nama}" kelas ${row.kelas} (${row.hari}).`,
    dataBaru: input,
  })

  return toJadwalAdmin(row)
}

export async function updateJadwal(id: bigint, input: JadwalInput, actor: Actor): Promise<JadwalAdmin> {
  const before = await prisma.tbl_jadwal.findUniqueOrThrow({ where: { id_jadwal: id } })
  const resolved = await resolveReferensi(input)

  const row = await prisma.tbl_jadwal.update({
    where: { id_jadwal: id },
    data: { ...toRowData(resolved, input), ...stampUpdatedBy(actor) },
    include: JADWAL_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: row.id_jadwal,
    deskripsi: `${actor.nama} mengubah jadwal "${before.mata_kuliah_nama}" kelas ${before.kelas}.`,
    dataLama: before,
    dataBaru: input,
  })

  return toJadwalAdmin(row)
}

export async function deleteJadwal(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_jadwal.findUniqueOrThrow({ where: { id_jadwal: id } })
  await prisma.tbl_jadwal.delete({ where: { id_jadwal: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus jadwal "${before.mata_kuliah_nama}" kelas ${before.kelas}.`,
    dataLama: before,
  })
}