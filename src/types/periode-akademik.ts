import { z } from "zod"

// ============================================================
// KONSTANTA & LABEL
// ============================================================

export const SEMESTER_PERIODE = ["Ganjil", "Genap"] as const
export type SemesterPeriode = (typeof SEMESTER_PERIODE)[number]

// ============================================================
// VALIDASI INPUT
// ============================================================

const TAHUN_AJARAN_PATTERN = /^\d{4}\/\d{4}$/

export const periodeAkademikInputSchema = z
  .object({
    tahunAjaran: z
      .string()
      .trim()
      .regex(TAHUN_AJARAN_PATTERN, "Format harus TAHUN/TAHUN, contoh 2025/2026"),
    semester: z.enum(SEMESTER_PERIODE, { message: "Semester tidak valid" }),
  })
  .refine(
    (value) => {
      const [awal, akhir] = value.tahunAjaran.split("/").map(Number)
      return akhir === awal + 1
    },
    { message: "Tahun kedua harus tahun pertama + 1 (contoh 2025/2026, bukan 2025/2027)", path: ["tahunAjaran"] },
  )
export type PeriodeAkademikInput = z.infer<typeof periodeAkademikInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type PeriodeAkademikAttribution = { id: string; nama: string; foto: string | null } | null

export type PeriodeAkademikAdmin = {
  id: string
  tahunAjaran: string
  semester: SemesterPeriode
  aktif: boolean
  createdAt: string
  updatedAt: string
  createdBy: PeriodeAkademikAttribution
  updatedBy: PeriodeAkademikAttribution
}