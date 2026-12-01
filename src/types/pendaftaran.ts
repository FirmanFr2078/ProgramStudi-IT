import { z } from "zod"

import { optionalHttpsUrl, textListSchema } from "@/types/shared-schema"

// ============================================================
// VALIDASI -- URUTAN (dipakai jalur & langkah)
// ============================================================

const urutanSchema = z
  .number({ message: "Urutan harus berupa angka" })
  .int("Urutan harus bilangan bulat")
  .min(0, "Urutan minimal 0")
  .max(9999, "Urutan maksimal 9999")
  .default(0)

// ============================================================
// JALUR PENDAFTARAN
// ============================================================

export const jalurInputSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(1, "Nama jalur wajib diisi")
    .max(100, "Nama jalur maksimal 100 karakter"),
  deskripsi: z
    .string()
    .trim()
    .min(1, "Deskripsi wajib diisi")
    .max(1000, "Deskripsi maksimal 1000 karakter"),
  syarat: textListSchema("Syarat", { min: 1, maxItems: 20, maxLength: 200 }),
  tautanDaftar: optionalHttpsUrl("Tautan pendaftaran"),
  tampilPublik: z.boolean().default(false),
  urutan: urutanSchema,
})
export type JalurInput = z.infer<typeof jalurInputSchema>

export type JalurAttribution = { id: string; nama: string } | null

export type JalurAdmin = {
  id: string
  nama: string
  deskripsi: string
  syarat: string[]
  tautanDaftar: string | null
  tampilPublik: boolean
  urutan: number
  createdAt: string
  updatedAt: string
  createdBy: JalurAttribution
  updatedBy: JalurAttribution
}

export type JalurPublik = {
  nama: string
  deskripsi: string
  syarat: string[]
  tautanDaftar: string | null
}

// ============================================================
// TAHAPAN PENDAFTARAN
// ============================================================

export const langkahInputSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(1, "Judul wajib diisi")
    .max(150, "Judul maksimal 150 karakter"),
  deskripsi: z
    .string()
    .trim()
    .min(1, "Deskripsi wajib diisi")
    .max(500, "Deskripsi maksimal 500 karakter"),
  urutan: urutanSchema,
})
export type LangkahInput = z.infer<typeof langkahInputSchema>

export type LangkahAdmin = {
  id: string
  judul: string
  deskripsi: string
  urutan: number
}

export type LangkahPublik = {
  judul: string
  deskripsi: string
}