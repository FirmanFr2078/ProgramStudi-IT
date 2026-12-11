import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { TendikForm } from "@/components/dashboard/tendik/tendik-form"
import { getTendikByIdAdmin } from "@/database/tendik"
import { requirePermissionPage } from "@/lib/auth"
import { InvalidIdError, parseBigIntId } from "@/lib/ids"

export const metadata: Metadata = { title: "Edit Tendik" }

export default async function EditTendikPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermissionPage("sdm:manage")
  const { id } = await params

  let tendik
  try {
    tendik = await getTendikByIdAdmin(parseBigIntId(id))
  } catch (error) {
    if (error instanceof InvalidIdError) notFound()
    throw error
  }
  if (!tendik) notFound()

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Edit Tendik</h1>
        <p className="text-sm text-muted-foreground">Perbarui data {tendik.nama}.</p>
      </header>
      <TendikForm initial={tendik} />
    </div>
  )
}