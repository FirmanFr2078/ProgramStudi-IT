import { z } from "zod"

import { isHttpsUrl, optionalText, slugSchema, textListSchema } from "@/types/shared-schema"

export type UnitKerja =
  | "Tata Usaha"
  | "Layanan Akademik"
  | "Laboratorium"
  | "Perpustakaan"
  | "Keuangan dan Umum"

export type Tendik = {
  slug: string
  nama: string // termasuk gelar
  jabatan: string // mis. "Staf Administrasi Akademik"
  unitKerja: UnitKerja // tampil sebagai badge di kartu
  tugas: string[] // tugas pokok dan layanan
  lokasi: string // ruang staf, mis. "Ruang Tata Usaha, Gedung A lantai 1"
  jamLayanan: string
  pendidikan: string // pendidikan terakhir
  email: string
  telepon?: string // nomor kantor atau ekstensi
  foto?: string // path di public, mis. "/tendik/andi-contoh.jpg"
}

// ============================================================
// FOLDER FOTO & OPSI UNIT KERJA (dipakai form)
// ============================================================

/** Folder di bucket "images" untuk foto tendik. */
export const TENDIK_FOTO_FOLDER = "tendik"

export const UNIT_KERJA_OPTIONS = [
  "Tata Usaha",
  "Layanan Akademik",
  "Laboratorium",
  "Perpustakaan",
  "Keuangan dan Umum",
] as const satisfies readonly UnitKerja[]

// ============================================================
// VALIDASI INPUT DASHBOARD (CREATE & UPDATE)
// ============================================================

// Foto disimpan sebagai path di bucket "images" (tendik/<file>).
// URL https tetap diterima supaya baris lama yang berisi URL tidak gagal disimpan ulang.
const FOTO_PATH_PATTERN = new RegExp(`^${TENDIK_FOTO_FOLDER}/[A-Za-z0-9._-]+$`)

const fotoSchema = z
  .string()
  .trim()
  .max(255, "Path foto maksimal 255 karakter")
  .nullable()
  .optional()
  .transform((value) => (value ? value : null))
  .refine(
    (value) => value === null || FOTO_PATH_PATTERN.test(value) || isHttpsUrl(value),
    "Path foto tidak valid",
  )

export const tendikInputSchema = z.object({
  slug: slugSchema,
  nama: z.string().trim().min(1, "Nama wajib diisi").max(150, "Nama maksimal 150 karakter"),
  jabatan: z
    .string()
    .trim()
    .min(1, "Jabatan wajib diisi")
    .max(100, "Jabatan maksimal 100 karakter"),
  unitKerja: z.enum(UNIT_KERJA_OPTIONS, { message: "Unit kerja tidak valid" }),
  tugas: textListSchema("Tugas", { min: 1, maxItems: 15, maxLength: 150 }),
  lokasi: z
    .string()
    .trim()
    .min(1, "Lokasi wajib diisi")
    .max(150, "Lokasi maksimal 150 karakter"),
  jamLayanan: z
    .string()
    .trim()
    .min(1, "Jam layanan wajib diisi")
    .max(50, "Jam layanan maksimal 50 karakter"),
  pendidikan: z
    .string()
    .trim()
    .min(1, "Pendidikan wajib diisi")
    .max(150, "Pendidikan maksimal 150 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(150, "Email maksimal 150 karakter")
    .pipe(z.email({ message: "Format email tidak valid" })),
  telepon: optionalText(20, "Telepon").refine(
    (value) => value === null || /^[0-9+\-\s()]+$/.test(value),
    "Telepon hanya boleh berisi angka, spasi, +, -, dan tanda kurung",
  ),
  foto: fotoSchema,
})

export type TendikInput = z.infer<typeof tendikInputSchema>

// ============================================================
// VIEW ADMIN
// ============================================================

export type TendikAttribution = { id: string; nama: string; foto: string | null } | null

export type TendikAdmin = {
  id: string
  slug: string
  nama: string
  jabatan: string
  unitKerja: UnitKerja
  tugas: string[]
  lokasi: string
  jamLayanan: string
  pendidikan: string
  email: string
  telepon: string | null
  foto: string | null // URL publik siap dipakai untuk <img>
  fotoPath: string | null // nilai asli di database
  createdAt: string
  updatedAt: string
  createdBy: TendikAttribution
  updatedBy: TendikAttribution
}