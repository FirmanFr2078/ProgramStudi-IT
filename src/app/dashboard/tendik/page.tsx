import type { Metadata } from "next"

import { TendikListView } from "@/components/dashboard/tendik/tendik-list-view"
import { requirePermissionPage } from "@/lib/auth"

export const metadata: Metadata = { title: "Tenaga Kependidikan" }

export default async function TendikPage() {
  await requirePermissionPage("sdm:manage")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Tenaga Kependidikan</h1>
        <p className="text-sm text-muted-foreground">
          Kelola data tenaga kependidikan yang tampil di halaman publik.
        </p>
      </div>
      <TendikListView />
    </div>
  )
}