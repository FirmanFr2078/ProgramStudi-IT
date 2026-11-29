import { z } from "zod"

import { ROLES } from "@/config/auth"
import type { Role } from "./auth"

// ============================================================
// BUAT PENGGUNA BARU -- POST /api/dashboard/pengguna
// ============================================================
export const penggunaCreateSchema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter"),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username minimal 3 karakter")
    .max(50, "Username maksimal 50 karakter")
    .regex(/^[a-z0-9._-]+$/, "Username hanya boleh huruf kecil, angka, titik, underscore, dan tanda hubung"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(150, "Email maksimal 150 karakter")
    .pipe(z.email({ message: "Format email tidak valid" })),
  password: z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
  role: z.enum(ROLES, { message: "Role tidak valid" }),
  isActive: z.boolean().default(true),
})

export type PenggunaCreateInput = z.infer<typeof penggunaCreateSchema>

// ============================================================
// EDIT PENGGUNA -- PATCH /api/dashboard/pengguna/[id]
// Username & password sengaja TIDAK diubah lewat sini -- username permanen
// sejak dibuat, ganti password pakai alur akun pemiliknya sendiri. Kalau
// nanti butuh "reset password oleh admin", itu endpoint terpisah.
// ============================================================
export const penggunaUpdateSchema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(150, "Email maksimal 150 karakter")
    .pipe(z.email({ message: "Format email tidak valid" })),
  role: z.enum(ROLES, { message: "Role tidak valid" }),
  isActive: z.boolean(),
})

export type PenggunaUpdateInput = z.infer<typeof penggunaUpdateSchema>

// ============================================================
// VIEW ADMIN
// ============================================================
export type PenggunaAdmin = {
  id: string
  nama: string
  username: string
  email: string
  role: Role
  isActive: boolean
  foto: string | null
  lastLoginAt: string | null
  createdAt: string
}