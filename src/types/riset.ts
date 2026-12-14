import { z } from "zod"

import { optionalHttpsUrl, optionalText } from "@/types/shared-schema"

// ============================================================
// KONSTANTA
// ============================================================

export const JENIS_RISET = ["Penelitian", "Pengabdian"] as const
export type JenisRiset = (typeof JENIS_RISET)[number]

export const PERAN_ANGGOTA = ["Dosen", "Mahasiswa"] as const
export type PeranAnggota = (typeof PERAN_ANGGOTA)[number]

export const JENIS_LUARAN = ["Jurnal", "Prosiding", "Buku atau Book Chapter", "HKI", "Lainnya"] as const
export type JenisLuaran = (typeof JENIS_LUARAN)[number]

/**
 * Cuma SARAN buat dropdown di form -- bukan enum yang mengunci nilai yang
 * tersimpan. Field aslinya (sumberDana, indeksasi, skema) tetap teks bebas,
 * jadi kalau admin pilih di luar daftar ini lewat opsi "Lainnya", atau ada
 * sumber dana/indeksasi baru yang belum masuk daftar, tetap bisa diisi tanpa
 * perlu ubah kode.
 */
export const SUMBER_DANA_SARAN = [
  "Mandiri",
  "Internal Perguruan Tinggi (PNBP)",
  "Kementerian atau DRTPM",
  "BRIN",
  "LPDP",
  "Pemerintah Daerah",
  "Mitra atau Industri",
] as const

export const INDEKSASI_SARAN = [
  "SINTA 1",
  "SINTA 2",
  "SINTA 3",
  "SINTA 4",
  "SINTA 5",
  "SINTA 6",
  "Garuda",
  "Scopus",
  "Tidak Terindeks",
] as const

// ============================================================
// VALIDASI INPUT
// ============================================================

export const anggotaSchema = z.object({
  nama: z.string().trim().min(1, "Nama anggota wajib diisi").max(150, "Nama maksimal 150 karakter"),
  peran: z.enum(PERAN_ANGGOTA).nullable(),
})
export type AnggotaPeneliti = z.infer<typeof anggotaSchema>

export const luaranSchema = z.object({
  jenis: z.enum(JENIS_LUARAN),
  tautan: optionalHttpsUrl("Tautan"),
})
export type LuaranItem = z.infer<typeof luaranSchema>

/**
 * `jenis` SENGAJA tidak ada di sini -- jenis riset ditentukan oleh endpoint
 * mana yang dipanggil (/riset/penelitian vs /riset/pengabdian), bukan isian
 * form, dan tidak bisa diubah setelah data dibuat.
 */
export const risetInputSchema = z.object({
  judul: z.string().trim().min(1, "Judul wajib diisi").max(2000, "Judul maksimal 2000 karakter"),
  publikasi: optionalText(300, "Publikasi"),
  indeksasi: optionalText(100, "Indeksasi"),
  skema: optionalText(150, "Skema"),
  ketua: z.string().trim().min(1, "Ketua wajib diisi").max(150, "Ketua maksimal 150 karakter"),
  anggota: z.array(anggotaSchema).max(20, "Anggota maksimal 20 orang"),
  tahun: z
    .number({ message: "Tahun harus berupa angka" })
    .int("Tahun harus bilangan bulat")
    .min(2000, "Tahun minimal 2000")
    .max(2100, "Tahun maksimal 2100"),
  sumberDana: optionalText(150, "Sumber dana"),
  luaran: z.array(luaranSchema).max(20, "Luaran maksimal 20 item"),
  tampilPublik: z.boolean().default(false),
})
export type RisetInput = z.infer<typeof risetInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type RisetAttribution = { id: string; nama: string; foto: string | null } | null

export type RisetAdmin = {
  id: string
  jenis: JenisRiset
  judul: string
  publikasi: string | null
  indeksasi: string | null
  skema: string | null
  ketua: string
  anggota: AnggotaPeneliti[]
  tahun: number
  sumberDana: string | null
  luaran: LuaranItem[]
  tampilPublik: boolean
  urutan: number
  createdAt: string
  updatedAt: string
  createdBy: RisetAttribution
  updatedBy: RisetAttribution
}

// ============================================================
// REORDER
// ============================================================

export const risetReorderSchema = z.object({
  ids: z.array(z.string().regex(/^\d+$/, "Id tidak valid")).min(1, "Minimal 1 id"),
})
export type RisetReorderInput = z.infer<typeof risetReorderSchema>