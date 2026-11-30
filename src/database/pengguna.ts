import "server-only"

import bcrypt from "bcryptjs"

import type { Actor } from "@/lib/authorship"
import { logEntityMutation } from "@/lib/authorship"
import { prisma } from "@/lib/prisma"
import { getPublicUrl } from "@/lib/storage"
import type { PenggunaAdmin, PenggunaCreateInput, PenggunaUpdateInput } from "@/types"

function resolveFoto(value: string | null): string | null {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  return getPublicUrl("images", value) ?? value
}

export class PenggunaConflictError extends Error {
  constructor(public readonly errors: Record<string, string[]>) {
    super("Ada data pengguna lain yang memakai nilai unik yang sama.")
    this.name = "PenggunaConflictError"
  }
}

/** Cegah admin menonaktifkan/menghapus/mereset/menurunkan role akunnya sendiri -- anti self-lockout. */
export class PenggunaSelfActionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "PenggunaSelfActionError"
  }
}

async function assertUniqueUsernameEmail(username: string, email: string, excludeId?: string) {
  const rows = await prisma.tbl_profiles.findMany({
    where: {
      OR: [{ username }, { email }],
      ...(excludeId ? { NOT: { id_profile: excludeId } } : {}),
    },
    select: { username: true, email: true },
  })

  const errors: Record<string, string[]> = {}
  for (const row of rows) {
    if (row.username === username) errors.username = ["Username sudah dipakai pengguna lain."]
    if (row.email === email) errors.email = ["Email sudah dipakai pengguna lain."]
  }
  if (Object.keys(errors).length > 0) throw new PenggunaConflictError(errors)
}

function toPenggunaAdmin(row: {
  id_profile: string
  nama: string
  username: string
  email: string
  role: string
  is_active: boolean
  foto: string | null
  last_login_at: Date | null
  created_at: Date
}): PenggunaAdmin {
  return {
    id: row.id_profile,
    nama: row.nama,
    username: row.username,
    email: row.email,
    role: row.role as PenggunaAdmin["role"],
    isActive: row.is_active,
    foto: resolveFoto(row.foto),
    lastLoginAt: row.last_login_at ? row.last_login_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  }
}

export async function listPenggunaAdmin(): Promise<PenggunaAdmin[]> {
  const rows = await prisma.tbl_profiles.findMany({ orderBy: { created_at: "asc" } })
  return rows.map(toPenggunaAdmin)
}

export async function getPenggunaByIdAdmin(id: string): Promise<PenggunaAdmin | null> {
  const row = await prisma.tbl_profiles.findUnique({ where: { id_profile: id } })
  return row ? toPenggunaAdmin(row) : null
}

export async function createPengguna(input: PenggunaCreateInput, actor: Actor): Promise<PenggunaAdmin> {
  await assertUniqueUsernameEmail(input.username, input.email)
  const hashed = await bcrypt.hash(input.password, 12)

  const row = await prisma.tbl_profiles.create({
    data: {
      nama: input.nama,
      username: input.username,
      email: input.email,
      password: hashed,
      role: input.role,
      is_active: input.isActive,
    },
  })

  await logEntityMutation({
    actor,
    action: "create",
    entity: "tbl_profiles",
    entityId: row.id_profile,
    deskripsi: `"${actor.username}" menambahkan pengguna baru "${row.username}".`,
    dataBaru: { nama: row.nama, username: row.username, email: row.email, role: row.role },
  })

  return toPenggunaAdmin(row)
}

export async function updatePengguna(id: string, input: PenggunaUpdateInput, actor: Actor): Promise<PenggunaAdmin> {
  const before = await prisma.tbl_profiles.findUniqueOrThrow({ where: { id_profile: id } })

  if (id === actor.id && (input.role !== before.role || input.isActive !== before.is_active)) {
    throw new PenggunaSelfActionError("Kamu tidak bisa mengubah role atau status aktif akunmu sendiri lewat sini.")
  }

  await assertUniqueUsernameEmail(before.username, input.email, id)

  const row = await prisma.tbl_profiles.update({
    where: { id_profile: id },
    data: { nama: input.nama, email: input.email, role: input.role, is_active: input.isActive },
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: "tbl_profiles",
    entityId: row.id_profile,
    deskripsi: `"${actor.username}" memperbarui data pengguna "${row.username}".`,
    dataLama: { nama: before.nama, email: before.email, role: before.role, isActive: before.is_active },
    dataBaru: { nama: row.nama, email: row.email, role: row.role, isActive: row.is_active },
  })

  return toPenggunaAdmin(row)
}

export async function deletePengguna(id: string, actor: Actor): Promise<void> {
  if (id === actor.id) {
    throw new PenggunaSelfActionError("Kamu tidak bisa menghapus akunmu sendiri.")
  }

  const row = await prisma.tbl_profiles.delete({ where: { id_profile: id } })

  await logEntityMutation({
    actor,
    action: "delete",
    entity: "tbl_profiles",
    entityId: row.id_profile,
    deskripsi: `"${actor.username}" menghapus pengguna "${row.username}".`,
    dataLama: { nama: row.nama, username: row.username, email: row.email, role: row.role },
  })
}

const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%"

function generateRandomPassword(length = 14) {
  // crypto global (Web Crypto) sudah tersedia di server Next.js tanpa import --
  // sama kayak crypto.randomUUID() yang dipakai lib/storage.ts.
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => PASSWORD_CHARS[byte % PASSWORD_CHARS.length]).join("")
}

/**
 * Dipakai saat pemilik akun lupa password & nggak bisa login sendiri lagi.
 * Password lama langsung tidak berlaku, session_version naik jadi semua sesi
 * lama ter-revoke. Password baru plaintext di-return SEKALI ke pemanggil --
 * tidak pernah disimpan di mana pun selain hash-nya di database.
 */
export async function resetPenggunaPassword(id: string, actor: Actor): Promise<string> {
  if (id === actor.id) {
    throw new PenggunaSelfActionError("Ganti password akunmu sendiri lewat dialog Akun, bukan dari sini.")
  }

  const target = await prisma.tbl_profiles.findUniqueOrThrow({ where: { id_profile: id } })

  const newPassword = generateRandomPassword()
  const hashed = await bcrypt.hash(newPassword, 12)

  await prisma.tbl_profiles.update({
    where: { id_profile: id },
    data: { password: hashed, session_version: { increment: 1 } },
  })

  await logEntityMutation({
    actor,
    action: "update",
    entity: "tbl_profiles",
    entityId: id,
    deskripsi: `"${actor.username}" mereset password pengguna "${target.username}".`,
  })

  return newPassword
}