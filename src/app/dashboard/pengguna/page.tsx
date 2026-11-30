import type { Metadata } from "next"

import { PenggunaTable } from "@/components/dashboard/pengguna/pengguna-table"
import { requirePermissionPage } from "@/lib/auth"

export const metadata: Metadata = { title: "Pengguna" }

export default async function PenggunaPage() {
  const user = await requirePermissionPage("pengguna:manage")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Pengguna</h1>
        <p className="text-sm text-muted-foreground">
          Akun yang bisa masuk ke dashboard ini. Situs privat -- tidak ada pendaftaran mandiri, semua akun dibuat manual di sini.
        </p>
      </div>
      <PenggunaTable currentUserId={user.id} />
    </div>
  )
}