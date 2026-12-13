import type { Metadata } from "next"

import { requirePermissionPage } from "@/lib/auth"
import { PenelitianForm } from "@/components/dashboard/penelitian/penelitian-form"

export const metadata: Metadata = { title: "Tambah Penelitian" }

export default async function TambahPenelitianPage() {
  await requirePermissionPage("penelitian:manage")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Tambah Penelitian</h1>
        <p className="text-sm text-muted-foreground">Daftarkan data penelitian baru.</p>
      </header>
      <PenelitianForm />
    </div>
  )
}