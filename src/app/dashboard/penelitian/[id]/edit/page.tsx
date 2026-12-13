import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { requirePermissionPage } from "@/lib/auth"
import { getRisetByIdAdmin } from "@/database/riset"
import { InvalidIdError, parseBigIntId } from "@/lib/ids"
import { PenelitianForm } from "@/components/dashboard/penelitian/penelitian-form"

export const metadata: Metadata = { title: "Edit Penelitian" }

export default async function EditPenelitianPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermissionPage("penelitian:manage")
  const { id } = await params

  let penelitian
  try {
    penelitian = await getRisetByIdAdmin(parseBigIntId(id), "Penelitian")
  } catch (error) {
    if (error instanceof InvalidIdError) notFound()
    throw error
  }
  if (!penelitian) notFound()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Edit Penelitian</h1>
        <p className="text-sm text-muted-foreground">Perbarui data &quot;{penelitian.judul}&quot;.</p>
      </header>
      <PenelitianForm initial={penelitian} />
    </div>
  )
}