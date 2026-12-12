import { z } from "zod"

// ============================================================
// TIPE LAMA (dipakai src/data/kurikulum.ts utk landing -- JANGAN diubah
// dulu, baru disentuh saat giliran modul landing/dummy-nya dikerjakan)
// ============================================================

export type MataKuliah = {
  kode: string
  nama: string
  sks: number
  jenis: "Wajib" | "Pilihan"
  semester: number // 1–8
}

// ============================================================
// KONSTANTA & LABEL (admin)
// ============================================================

export const JENIS_MATA_KULIAH = ["Wajib", "Pilihan"] as const
export type JenisMataKuliah = (typeof JENIS_MATA_KULIAH)[number]

const ANGKATAN_MIN = 2000
const ANGKATAN_MAX = 2100

// ============================================================
// VALIDASI INPUT -- MATA KULIAH (baris nested di form Kurikulum)
// ============================================================

export const mataKuliahInputSchema = z.object({
  // Diisi kalau baris ini mata kuliah yang SUDAH ADA (dari initial values) --
  // dipakai server buat tahu mana yang diupdate di tempat, bukan
  // dihapus+dibuat ulang. Baris baru dikirim tanpa `id`.
  id: z.string().optional(),
  kode: z.string().trim().min(1, "Kode wajib diisi").max(20, "Kode maksimal 20 karakter"),
  nama: z.string().trim().min(1, "Nama mata kuliah wajib diisi").max(150, "Nama maksimal 150 karakter"),
  sks: z
    .number({ message: "SKS harus berupa angka" })
    .int("SKS harus bilangan bulat")
    .min(1, "SKS minimal 1")
    .max(24, "SKS maksimal 24"),
  jenis: z.enum(JENIS_MATA_KULIAH, { message: "Jenis tidak valid" }),
  semester: z
    .number({ message: "Semester harus berupa angka" })
    .int("Semester harus bilangan bulat")
    .min(1, "Semester minimal 1")
    .max(8, "Semester maksimal 8"),
})
export type MataKuliahInput = z.infer<typeof mataKuliahInputSchema>

// ============================================================
// VALIDASI INPUT -- KURIKULUM
// ============================================================

export const kurikulumInputSchema = z
  .object({
    nama: z.string().trim().min(1, "Nama kurikulum wajib diisi").max(100, "Nama maksimal 100 karakter"),
    angkatanMulai: z
      .number({ message: "Angkatan mulai harus berupa angka" })
      .int("Angkatan mulai harus bilangan bulat")
      .min(ANGKATAN_MIN, `Angkatan mulai minimal ${ANGKATAN_MIN}`)
      .max(ANGKATAN_MAX, `Angkatan mulai maksimal ${ANGKATAN_MAX}`),
    angkatanSelesai: z
      .number()
      .int()
      .min(ANGKATAN_MIN)
      .max(ANGKATAN_MAX)
      .nullable()
      .optional()
      .transform((value) => value ?? null),
    mataKuliah: z.array(mataKuliahInputSchema).max(200, "Mata kuliah maksimal 200 baris").default([]),
  })
  .refine((value) => value.angkatanSelesai === null || value.angkatanSelesai >= value.angkatanMulai, {
    message: "Angkatan selesai tidak boleh sebelum angkatan mulai.",
    path: ["angkatanSelesai"],
  })
  .refine(
    (value) => {
      const kodes = value.mataKuliah.map((mk) => mk.kode.trim().toLowerCase())
      return new Set(kodes).size === kodes.length
    },
    { message: "Ada kode mata kuliah yang duplikat dalam kurikulum ini.", path: ["mataKuliah"] },
  )
export type KurikulumInput = z.infer<typeof kurikulumInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type KurikulumAttribution = { id: string; nama: string; foto: string | null } | null

export type MataKuliahAdmin = {
  id: string
  kode: string
  nama: string
  sks: number
  jenis: JenisMataKuliah
  semester: number
}

export type KurikulumAdmin = {
  id: string
  nama: string
  angkatanMulai: number
  angkatanSelesai: number | null
  mataKuliah: MataKuliahAdmin[]
  createdAt: string
  updatedAt: string
  createdBy: KurikulumAttribution
  updatedBy: KurikulumAttribution
}