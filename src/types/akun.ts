import { z } from "zod"

/** Folder di bucket "images" untuk foto profil akun (siapa pun, bukan cuma dosen). */
export const AKUN_FOTO_FOLDER = "profil"

const FOTO_PATH_PATTERN = new RegExp(`^${AKUN_FOTO_FOLDER}/[A-Za-z0-9._-]+$`)

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

const akunFotoSchema = z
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

// ============================================================
// GANTI NAMA & FOTO -- PATCH /api/dashboard/akun
// ============================================================
export const akunProfilSchema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter"),
  foto: akunFotoSchema,
})

export type AkunProfilInput = z.infer<typeof akunProfilSchema>

// ============================================================
// GANTI PASSWORD -- PATCH /api/dashboard/akun/password
// ============================================================
export const akunPasswordSchema = z
  .object({
    passwordLama: z.string().min(1, "Password lama wajib diisi"),
    passwordBaru: z
      .string()
      .min(8, "Password baru minimal 8 karakter")
      .max(72, "Password baru maksimal 72 karakter"), // batas bcrypt
    konfirmasiPassword: z.string(),
  })
  .refine((value) => value.passwordBaru === value.konfirmasiPassword, {
    message: "Konfirmasi tidak sama dengan password baru.",
    path: ["konfirmasiPassword"],
  })
  .refine((value) => value.passwordLama !== value.passwordBaru, {
    message: "Password baru tidak boleh sama dengan password lama.",
    path: ["passwordBaru"],
  })

export type AkunPasswordInput = z.infer<typeof akunPasswordSchema>

// ============================================================
// VIEW
// ============================================================
export type AkunSelf = {
  id: string
  nama: string
  username: string
  email: string
  role: string
  foto: string | null // URL publik siap pakai
  fotoPath: string | null // nilai asli di database
}