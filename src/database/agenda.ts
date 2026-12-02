import "server-only"

import type { Prisma } from "@generated/client"

import { logEntityMutation, stampCreatedBy, stampUpdatedBy, type Actor } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import { deleteFile, getPublicUrl } from "@/lib/storage"
import {
  AGENDA_GAMBAR_FOLDER,
  type AgendaAdmin,
  type AgendaAttribution,
  type AgendaInput,
  type AgendaJadwalAdmin,
  type AgendaJadwalInput,
} from "@/types"

const ENTITY = "tbl_agenda"

const toIsoDate = (value: Date) => value.toISOString().slice(0, 10)
const toDbDate = (value: string) => new Date(`${value}T00:00:00.000Z`)
const toDbDateOrNull = (value: string | null) => (value ? toDbDate(value) : null)

function resolveImage(value: string | null): string | null {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  return getPublicUrl("images", value) ?? value
}

async function removeAgendaImageIfOwned(path: string | null | undefined) {
  if (!path || !path.startsWith(`${AGENDA_GAMBAR_FOLDER}/`)) return
  try {
    await deleteFile("images", path)
  } catch (error) {
    console.error("[AGENDA_IMAGE_CLEANUP]", error)
  }
}

const AGENDA_ADMIN_INCLUDE = {
  created_by: { select: { id_profile: true, nama: true, foto: true } },
  updated_by: { select: { id_profile: true, nama: true, foto: true } },
  jadwal: { orderBy: [{ urutan: "asc" }, { jam_mulai: "asc" }] },
} satisfies Prisma.tbl_agendaInclude

type AgendaRow = Prisma.tbl_agendaGetPayload<{ include: typeof AGENDA_ADMIN_INCLUDE }>
type AgendaJadwalRow = AgendaRow["jadwal"][number]

function toAttribution(row: { id_profile: string; nama: string; foto: string | null } | null): AgendaAttribution {
  return row ? { id: row.id_profile, nama: row.nama, foto: resolveImage(row.foto) } : null
}

function toAgendaJadwalAdmin(row: AgendaJadwalRow): AgendaJadwalAdmin {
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

function toAgendaAdmin(row: AgendaRow): AgendaAdmin {
  return {
    id: String(row.id_agenda),
    slug: row.slug,
    judul: row.judul,
    ringkasan: row.ringkasan,
    konten: row.konten,
    kategori: row.kategori,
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
    jadwal: row.jadwal.map(toAgendaJadwalAdmin),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdBy: toAttribution(row.created_by),
    updatedBy: toAttribution(row.updated_by),
  }
}

function toAgendaRowData(input: AgendaInput) {
  return {
    slug: input.slug,
    judul: input.judul,
    ringkasan: input.ringkasan,
    konten: input.konten,
    kategori: input.kategori,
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

function toJadwalCreateData(jadwal: AgendaJadwalInput[]) {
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

export async function listAgendaAdmin(): Promise<AgendaAdmin[]> {
  const rows = await prisma.tbl_agenda.findMany({
    include: AGENDA_ADMIN_INCLUDE,
    orderBy: [{ tanggal_mulai: "desc" }, { id_agenda: "desc" }],
  })
  return rows.map(toAgendaAdmin)
}

export async function getAgendaByIdAdmin(id: bigint): Promise<AgendaAdmin | null> {
  const row = await prisma.tbl_agenda.findUnique({
    where: { id_agenda: id },
    include: AGENDA_ADMIN_INCLUDE,
  })
  return row ? toAgendaAdmin(row) : null
}

export async function createAgenda(input: AgendaInput, actor: Actor): Promise<AgendaAdmin> {
  const row = await prisma.tbl_agenda.create({
    data: {
      ...toAgendaRowData(input),
      ...stampCreatedBy(actor),
      jadwal: { create: toJadwalCreateData(input.jadwal) },
    },
    include: AGENDA_ADMIN_INCLUDE,
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: ENTITY,
    entityId: row.id_agenda,
    deskripsi: `${actor.nama} membuat agenda "${row.judul}".`,
    dataBaru: input,
  })

  return toAgendaAdmin(row)
}

export async function updateAgenda(id: bigint, input: AgendaInput, actor: Actor): Promise<AgendaAdmin> {
  const before = await prisma.tbl_agenda.findUniqueOrThrow({ where: { id_agenda: id } })

  const row = await prisma.$transaction(async (tx) => {
    await tx.tbl_agenda_jadwal.deleteMany({ where: { agenda_id: id } })
    return tx.tbl_agenda.update({
      where: { id_agenda: id },
      data: {
        ...toAgendaRowData(input),
        ...stampUpdatedBy(actor),
        jadwal: { create: toJadwalCreateData(input.jadwal) },
      },
      include: AGENDA_ADMIN_INCLUDE,
    })
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: ENTITY,
    entityId: row.id_agenda,
    deskripsi: `${actor.nama} mengubah agenda "${row.judul}".`,
    dataLama: before,
    dataBaru: input,
  })

  if (before.gambar && before.gambar !== input.gambar) {
    await removeAgendaImageIfOwned(before.gambar)
  }

  return toAgendaAdmin(row)
}

export async function deleteAgenda(id: bigint, actor: Actor): Promise<void> {
  const before = await prisma.tbl_agenda.findUniqueOrThrow({ where: { id_agenda: id } })

  await prisma.tbl_agenda.delete({ where: { id_agenda: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: ENTITY,
    entityId: id,
    deskripsi: `${actor.nama} menghapus agenda "${before.judul}".`,
    dataLama: before,
  })

  await removeAgendaImageIfOwned(before.gambar)
}