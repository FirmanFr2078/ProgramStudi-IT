import { z } from "zod"

import { textListSchema } from "@/types/shared-schema"

// ============================================================
// KONSTANTA
// ============================================================

export const JENIS_RISET = ["Penelitian", "Pengabdian"] as const
export type JenisRiset = (typeof JENIS_RISET)[number]

// ============================================================
// VALIDASI INPUT
// ============================================================

/**
 * `jenis` SENGAJA tidak ada di sini -- jenis riset ditentukan oleh endpoint
 * mana yang dipanggil (/riset/penelitian vs /riset/pengabdian), bukan isian
 * form, dan tidak bisa diubah setelah data dibuat.
 */
export const risetInputSchema = z.object({
  judul: z.string().trim().min(1, "Judul wajib diisi").max(250, "Judul maksimal 250 karakter"),
  skema: z.string().trim().min(1, "Skema wajib diisi").max(150, "Skema maksimal 150 karakter"),
  ketua: z.string().trim().min(1, "Ketua wajib diisi").max(150, "Ketua maksimal 150 karakter"),
  anggota: textListSchema("Anggota", { maxItems: 20, maxLength: 150 }),
  tahun: z
    .number({ message: "Tahun harus berupa angka" })
    .int("Tahun harus bilangan bulat")
    .min(2000, "Tahun minimal 2000")
    .max(2100, "Tahun maksimal 2100"),
  sumberDana: z
    .string()
    .trim()
    .min(1, "Sumber dana wajib diisi")
    .max(150, "Sumber dana maksimal 150 karakter"),
  luaran: textListSchema("Luaran", { maxItems: 20, maxLength: 300 }),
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
  skema: string
  ketua: string
  anggota: string[]
  tahun: number
  sumberDana: string
  luaran: string[]
  tampilPublik: boolean
  urutan: number
  createdAt: string
  updatedAt: string
  createdBy: RisetAttribution
  updatedBy: RisetAttribution
}

export const risetReorderSchema = z.object({
  ids: z.array(z.string().regex(/^\d+$/, "Id tidak valid")).min(1, "Minimal 1 id"),
})
export type RisetReorderInput = z.infer<typeof risetReorderSchema>