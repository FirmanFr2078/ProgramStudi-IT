import type { Metadata } from "next"

import { TendikForm } from "@/components/dashboard/tendik/tendik-form"
import { requirePermissionPage } from "@/lib/auth"

export const metadata: Metadata = { title: "Tambah Tendik" }

export default async function TambahTendikPage() {
  await requirePermissionPage("sdm:manage")

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Tambah Tendik</h1>
        <p className="text-sm text-muted-foreground">Isi data tenaga kependidikan baru.</p>
      </header>
      <TendikForm />
    </div>
  )
}