import { z } from "zod"

import { STATUS_KEGIATAN, type StatusKegiatan } from "@/types/kerja-sama"
import {
  isHttpsUrl,
  isoDateSchema,
  optionalHttpsUrl,
  optionalIsoDateSchema,
  optionalText,
  paragraphListSchema,
  slugSchema,
} from "@/types/shared-schema"

// ============================================================
// KONSTANTA & LABEL
// ============================================================

export const KATEGORI_AGENDA = ["Seminar", "Workshop", "Lomba", "KuliahUmum", "Lainnya"] as const
export type KategoriAgenda = (typeof KATEGORI_AGENDA)[number]

/** Label tampilan -- enum Prisma pakai @map("Kuliah Umum") cuma di level DB, value TS/form tetap "KuliahUmum". */
export const KATEGORI_AGENDA_LABEL: Record<KategoriAgenda, string> = {
  Seminar: "Seminar",
  Workshop: "Workshop",
  Lomba: "Lomba",
  KuliahUmum: "Kuliah Umum",
  Lainnya: "Lainnya",
}

/** Status agenda pakai ulang enum StatusKegiatan (lihat kerja-sama.ts) -- jangan duplikasi. */
export const STATUS_AGENDA = STATUS_KEGIATAN
export type StatusAgenda = StatusKegiatan

/** Folder di bucket "images" untuk banner agenda. */
export const AGENDA_GAMBAR_FOLDER = "agenda"

const urutanSchema = z
  .number({ message: "Urutan harus berupa angka" })
  .int("Urutan harus bilangan bulat")
  .min(0, "Urutan minimal 0")
  .max(9999, "Urutan maksimal 9999")
  .default(0)

// ============================================================
// VALIDASI INPUT -- JADWAL (rundown/sesi)
// ============================================================

const jamSchema = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, `${label} harus format JJ:MM (contoh 09:00)`)

export const agendaJadwalInputSchema = z
  .object({
    id: z.string().optional(),
    tanggal: optionalIsoDateSchema("Tanggal sesi"),
    jamMulai: jamSchema("Jam mulai"),
    jamSelesai: jamSchema("Jam selesai")
      .nullable()
      .optional()
      .transform((value) => value || null),
    judul: z
      .string()
      .trim()
      .min(1, "Judul sesi wajib diisi")
      .max(150, "Judul sesi maksimal 150 karakter"),
    pembicara: optionalText(150, "Pembicara"),
    deskripsi: optionalText(2000, "Deskripsi sesi"),
    urutan: z.number().int().min(0).max(999).default(0),
  })
  .refine((value) => value.jamSelesai === null || value.jamSelesai > value.jamMulai, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["jamSelesai"],
  })
export type AgendaJadwalInput = z.infer<typeof agendaJadwalInputSchema>

// ============================================================
// VALIDASI INPUT -- AGENDA
// ============================================================

const GAMBAR_PATH_PATTERN = new RegExp(`^${AGENDA_GAMBAR_FOLDER}/[A-Za-z0-9._-]+$`)

export const agendaInputSchema = z
  .object({
    slug: slugSchema,
    judul: z.string().trim().min(1, "Judul wajib diisi").max(200, "Judul maksimal 200 karakter"),
    ringkasan: z
      .string()
      .trim()
      .min(1, "Ringkasan wajib diisi")
      .max(300, "Ringkasan maksimal 300 karakter"),
    konten: paragraphListSchema("Konten", 30, 3000).default([]),
    kategori: z.enum(KATEGORI_AGENDA, { message: "Kategori tidak valid" }),
    status: z.enum(STATUS_AGENDA, { message: "Status tidak valid" }).default("Direncanakan"),
    tanggalMulai: isoDateSchema("Tanggal mulai"),
    tanggalSelesai: optionalIsoDateSchema("Tanggal selesai"),
    lokasi: z.string().trim().min(1, "Lokasi wajib diisi").max(200, "Lokasi maksimal 200 karakter"),
    tautanDaftar: optionalHttpsUrl("Tautan pendaftaran"),
    gambar: optionalText(255, "Path gambar").refine(
      (value) => value === null || GAMBAR_PATH_PATTERN.test(value) || isHttpsUrl(value),
      "Path gambar tidak valid",
    ),
    tampilPublik: z.boolean().default(false),
    unggulan: z.boolean().default(false),
    urutan: urutanSchema,
    jadwal: z.array(agendaJadwalInputSchema).max(50, "Jadwal maksimal 50 sesi").default([]),
  })
  .refine((value) => value.tanggalSelesai === null || value.tanggalSelesai >= value.tanggalMulai, {
    message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
    path: ["tanggalSelesai"],
  })
export type AgendaInput = z.infer<typeof agendaInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type AgendaAttribution = { id: string; nama: string; foto: string | null } | null

export type AgendaJadwalAdmin = {
  id: string
  tanggal: string | null
  jamMulai: string
  jamSelesai: string | null
  judul: string
  pembicara: string | null
  deskripsi: string | null
  urutan: number
}

export type AgendaAdmin = {
  id: string
  slug: string
  judul: string
  ringkasan: string
  konten: string[]
  kategori: KategoriAgenda
  status: StatusAgenda
  tanggalMulai: string
  tanggalSelesai: string | null
  lokasi: string
  tautanDaftar: string | null
  gambar: string | null
  gambarPath: string | null
  tampilPublik: boolean
  unggulan: boolean
  urutan: number
  jadwal: AgendaJadwalAdmin[]
  createdAt: string
  updatedAt: string
  createdBy: AgendaAttribution
  updatedBy: AgendaAttribution
}

// ============================================================
// VIEW PUBLIK (landing)
// ============================================================

export type AgendaJadwalPublik = {
  tanggal: string | null
  jamMulai: string
  jamSelesai: string | null
  judul: string
  pembicara: string | null
  deskripsi: string | null
}

export type AgendaPublik = {
  slug: string
  judul: string
  ringkasan: string
  konten: string[]
  kategori: KategoriAgenda
  status: StatusAgenda
  tanggalMulai: string
  tanggalSelesai: string | null
  lokasi: string
  tautanDaftar: string | null
  gambar: string | null
  unggulan: boolean
  jadwal: AgendaJadwalPublik[]
}