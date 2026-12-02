import type { Metadata } from "next"

import { JalurSection } from "@/components/dashboard/pendaftaran/jalur-section"
import { LangkahSection } from "@/components/dashboard/pendaftaran/langkah-section"
import { Separator } from "@/components/ui/separator"
import { requirePermissionPage } from "@/lib/auth"

export const metadata: Metadata = { title: "Pendaftaran" }

export default async function PendaftaranPage() {
  await requirePermissionPage("pendaftaran:manage")

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-extrabold">Pendaftaran</h1>
        <p className="text-sm text-muted-foreground">
          Atur jalur pendaftaran dan tahapan prosesnya -- keduanya tampil di halaman publik begitu disimpan.
        </p>
      </div>

      <JalurSection />

      <Separator />

      <LangkahSection />
    </div>
  )
}