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

export const KATEGORI_EVENT = ["Seminar", "Workshop", "Lomba", "Kuliah Umum", "Lainnya"] as const
export type KategoriEvent = (typeof KATEGORI_EVENT)[number]

/** Status event pakai ulang enum StatusKegiatan (lihat kerja-sama.ts) -- jangan duplikasi. */
export const STATUS_EVENT = STATUS_KEGIATAN
export type StatusEvent = StatusKegiatan

/** Folder di bucket "images" untuk banner event. */
export const EVENT_GAMBAR_FOLDER = "event"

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

export const eventJadwalInputSchema = z
  .object({
    // ada = baris lama (dipakai saat update utk cocokkan baris di DB), kosong = baris baru
    id: z.string().optional(),
    tanggal: optionalIsoDateSchema("Tanggal sesi"), // null = ikut tanggalMulai event (acara 1 hari)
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
export type EventJadwalInput = z.infer<typeof eventJadwalInputSchema>

// ============================================================
// VALIDASI INPUT -- EVENT
// ============================================================

const GAMBAR_PATH_PATTERN = new RegExp(`^${EVENT_GAMBAR_FOLDER}/[A-Za-z0-9._-]+$`)

export const eventInputSchema = z
  .object({
    slug: slugSchema,
    judul: z.string().trim().min(1, "Judul wajib diisi").max(200, "Judul maksimal 200 karakter"),
    ringkasan: z
      .string()
      .trim()
      .min(1, "Ringkasan wajib diisi")
      .max(300, "Ringkasan maksimal 300 karakter"),
    konten: paragraphListSchema("Konten", 30, 3000).default([]),
    kategori: z.enum(KATEGORI_EVENT, { message: "Kategori tidak valid" }),
    status: z.enum(STATUS_EVENT, { message: "Status tidak valid" }).default("Direncanakan"),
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
    jadwal: z.array(eventJadwalInputSchema).max(50, "Jadwal maksimal 50 sesi").default([]),
  })
  .refine((value) => value.tanggalSelesai === null || value.tanggalSelesai >= value.tanggalMulai, {
    message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
    path: ["tanggalSelesai"],
  })
export type EventInput = z.infer<typeof eventInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type EventAttribution = { id: string; nama: string } | null

export type EventJadwalAdmin = {
  id: string
  tanggal: string | null
  jamMulai: string
  jamSelesai: string | null
  judul: string
  pembicara: string | null
  deskripsi: string | null
  urutan: number
}

export type EventAdmin = {
  id: string
  slug: string
  judul: string
  ringkasan: string
  konten: string[]
  kategori: KategoriEvent
  status: StatusEvent
  tanggalMulai: string
  tanggalSelesai: string | null
  lokasi: string
  tautanDaftar: string | null
  gambar: string | null // public URL siap pakai utk preview
  gambarPath: string | null // path asli di database, utk disimpan kembali
  tampilPublik: boolean
  unggulan: boolean
  urutan: number
  jadwal: EventJadwalAdmin[]
  createdAt: string
  updatedAt: string
  createdBy: EventAttribution
  updatedBy: EventAttribution
}

// ============================================================
// VIEW PUBLIK (landing)
// Menggantikan tipe `Event` lama (yang punya field `waktu` string bebas) --
// src/data/event.ts dan komponen landing/informasi/event/* akan disesuaikan
// ke bentuk ini pada tahap UI, bukan pada tahap ini.
// ============================================================

export type EventJadwalPublik = {
  tanggal: string | null
  jamMulai: string
  jamSelesai: string | null
  judul: string
  pembicara: string | null
  deskripsi: string | null
}

export type EventPublik = {
  slug: string
  judul: string
  ringkasan: string
  konten: string[]
  kategori: KategoriEvent
  status: StatusEvent
  tanggalMulai: string
  tanggalSelesai: string | null
  lokasi: string
  tautanDaftar: string | null
  gambar: string | null
  unggulan: boolean
  jadwal: EventJadwalPublik[]
}