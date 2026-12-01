import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requirePermissionPage } from "@/lib/auth";
import { getMitraByIdAdmin } from "@/database/kerja-sama";
import { parseBigIntId, InvalidIdError } from "@/lib/ids";
import { MitraForm } from "@/components/dashboard/kerja-sama/mitra/mitra-form";

export const metadata: Metadata = { title: "Edit Mitra" };

export default async function EditMitraPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermissionPage("kerja-sama:manage");
  const { id } = await params;

  let mitra;
  try {
    mitra = await getMitraByIdAdmin(parseBigIntId(id));
  } catch (error) {
    if (error instanceof InvalidIdError) notFound();
    throw error;
  }
  if (!mitra) notFound();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Edit Mitra</h1>
        <p className="text-sm text-muted-foreground">Perbarui data &quot;{mitra.nama}&quot;.</p>
      </header>
      <MitraForm initial={mitra} />
    </div>
  );
}