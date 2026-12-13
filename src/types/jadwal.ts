import { z } from "zod"

import { idSchema, optionalIdSchema } from "@/types/shared-schema"

// ============================================================
// TIPE LAMA (dipakai src/data/jadwal.ts utk landing -- JANGAN diubah
// dulu, baru disentuh saat giliran modul landing/dummy-nya dikerjakan)
// ============================================================

export type Hari = "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat"

export type JadwalItem = {
  id: string
  hari: Hari
  jamMulai: string // "07:00"
  jamSelesai: string // "08:40"
  mataKuliah: string
  sks: number
  kelas: string // "TI 4A"
  dosen: string
  ruang: string
}

export const HARI_URUT: Hari[] = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"]

// ============================================================
// KONSTANTA (admin) -- tuple yang sama persis dgn HARI_URUT, dipakai z.enum.
// "satisfies readonly Hari[]" memastikan keduanya tidak pernah ketinggalan sinkron.
// ============================================================

export const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"] as const satisfies readonly Hari[]

// ============================================================
// VALIDASI INPUT
// ============================================================

const jamSchema = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, `${label} harus format JJ:MM (contoh 07:00)`)

export const jadwalInputSchema = z
  .object({
    periodeId: idSchema("Periode akademik"),
    hari: z.enum(HARI, { message: "Hari tidak valid" }),
    jamMulai: jamSchema("Jam mulai"),
    jamSelesai: jamSchema("Jam selesai"),
    // Wajib dipilih dari Kurikulum (bukan ketik bebas) -- nama/sks diresolve
    // di server, lihat catatan di src/database/jadwal.ts.
    mataKuliahId: idSchema("Mata kuliah"),
    kelas: z.string().trim().min(1, "Kelas wajib diisi").max(20, "Kelas maksimal 20 karakter"),
    // Dosen punya 2 jalur yang saling meniadakan di sisi UI: pilih dari daftar
    // (dosenId, FK ke tbl_dosen) ATAU ketik manual (dosenNamaManual, teks
    // bebas -- buat dosen lintas fakultas/prodi yang belum terdaftar di
    // tbl_dosen). Server memprioritaskan dosenId kalau dua-duanya kebetulan terisi.
    dosenId: optionalIdSchema("Dosen"),
    dosenNamaManual: z
      .string()
      .trim()
      .max(150, "Nama dosen maksimal 150 karakter")
      .nullable()
      .optional()
      .transform((value) => (value ? value : null)),
    ruang: z.string().trim().min(1, "Ruang wajib diisi").max(50, "Ruang maksimal 50 karakter"),
  })
  .refine((value) => value.jamSelesai > value.jamMulai, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["jamSelesai"],
  })
export type JadwalInput = z.infer<typeof jadwalInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type JadwalAttribution = { id: string; nama: string; foto: string | null } | null

export type JadwalAdmin = {
  id: string
  periodeId: string
  hari: Hari
  jamMulai: string
  jamSelesai: string
  mataKuliahId: string | null
  mataKuliahKode: string | null
  mataKuliahNama: string
  mataKuliahKurikulumNama: string | null
  sks: number
  kelas: string
  dosenId: string | null
  dosenNama: string | null
  ruang: string
  createdAt: string
  updatedAt: string
  createdBy: JadwalAttribution
  updatedBy: JadwalAttribution
}