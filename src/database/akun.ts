import "server-only"

import bcrypt from "bcryptjs"
import { cookies } from "next/headers"

import { logActivity } from "@/lib/activity-log"
import type { AuthenticatedUser } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AUTH_SESSION_COOKIE, AUTH_SESSION_MAX_AGE, createSessionToken } from "@/lib/session"
import { deleteFile, getPublicUrl } from "@/lib/storage"
import { AKUN_FOTO_FOLDER } from "@/types"
import type { AkunProfilInput, AkunSelf } from "@/types"

function resolveFoto(value: string | null): string | null {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  return getPublicUrl("images", value) ?? value
}

/** Hapus file lama dari Storage, hanya kalau memang punya folder akun ("profil/"). Best-effort. */
async function removeFotoIfOwned(path: string | null | undefined) {
  if (!path || !path.startsWith(`${AKUN_FOTO_FOLDER}/`)) return
  try {
    await deleteFile("images", path)
  } catch (error) {
    console.error("[AKUN_FOTO_CLEANUP]", error)
  }
}

/** Dipakai endpoint upload DELETE: file yang sudah dipakai jadi foto akun tidak boleh dihapus. */
export async function isAkunFotoInUse(path: string): Promise<boolean> {
  return (await prisma.tbl_profiles.count({ where: { foto: path } })) > 0
}

export class AkunPasswordError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AkunPasswordError"
  }
}

function toAkunSelf(row: {
  id_profile: string
  nama: string
  username: string
  email: string
  role: string
  foto: string | null
}): AkunSelf {
  return {
    id: row.id_profile,
    nama: row.nama,
    username: row.username,
    email: row.email,
    role: row.role,
    foto: resolveFoto(row.foto),
    fotoPath: row.foto,
  }
}

export async function getAkunSelf(userId: string): Promise<AkunSelf | null> {
  const row = await prisma.tbl_profiles.findUnique({ where: { id_profile: userId } })
  return row ? toAkunSelf(row) : null
}

/** Ganti nama & foto profil milik sendiri. Foto lama dihapus dari Storage kalau diganti/dihapus. */
export async function updateAkunProfil(actor: AuthenticatedUser, input: AkunProfilInput): Promise<AkunSelf> {
  const before = await prisma.tbl_profiles.findUniqueOrThrow({ where: { id_profile: actor.id } })

  const row = await prisma.tbl_profiles.update({
    where: { id_profile: actor.id },
    data: { nama: input.nama, foto: input.foto },
  })

  if (before.foto && before.foto !== input.foto) {
    await removeFotoIfOwned(before.foto)
  }

  await logActivity({
    actorId: actor.id,
    actorNama: input.nama,
    actorUsername: actor.username,
    action: "update",
    entity: "tbl_profiles",
    entityId: actor.id,
    deskripsi: `"${actor.username}" memperbarui profil akunnya sendiri.`,
  })

  return toAkunSelf(row)
}

/**
 * Ganti password milik sendiri. session_version dinaikkan supaya semua sesi
 * LAIN (device/browser lain) otomatis ke-revoke, tapi sesi yang sedang
 * dipakai langsung diberi token baru lewat cookie supaya tidak ikut logout.
 */
export async function updateAkunPassword(
  actor: AuthenticatedUser,
  passwordLama: string,
  passwordBaru: string,
): Promise<void> {
  const current = await prisma.tbl_profiles.findUniqueOrThrow({ where: { id_profile: actor.id } })

  const isValid = await bcrypt.compare(passwordLama, current.password)
  if (!isValid) {
    throw new AkunPasswordError("Password lama yang kamu masukkan salah.")
  }

  const hashed = await bcrypt.hash(passwordBaru, 12)

  const updated = await prisma.tbl_profiles.update({
    where: { id_profile: actor.id },
    data: { password: hashed, session_version: { increment: 1 } },
  })

  const token = await createSessionToken({
    userId: actor.id,
    role: "admin",
    sessionVersion: updated.session_version,
  })

  const cookieStore = await cookies()
  cookieStore.set(AUTH_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_SESSION_MAX_AGE,
  })

  await logActivity({
    actorId: actor.id,
    actorNama: actor.nama,
    actorUsername: actor.username,
    action: "update",
    entity: "tbl_profiles",
    entityId: actor.id,
    deskripsi: `"${actor.username}" mengganti password akunnya sendiri.`,
  })
}