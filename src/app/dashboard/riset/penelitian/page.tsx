import type { Metadata } from "next"

import { requirePermissionPage } from "@/lib/auth"
import { PenelitianListView } from "@/components/dashboard/riset/penelitian/penelitian-list-view"

export const metadata: Metadata = { title: "Penelitian" }

export default async function PenelitianPage() {
  await requirePermissionPage("penelitian:manage")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Penelitian</h1>
        <p className="text-sm text-muted-foreground">
          Kelola data penelitian dosen & mahasiswa yang tampil di landing.
        </p>
      </div>
      <PenelitianListView />
    </div>
  )
}