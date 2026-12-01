import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { NaskahForm } from "@/components/dashboard/kerja-sama/naskah/naskah-form";

export const metadata: Metadata = { title: "Tambah Naskah" };

export default async function TambahNaskahPage({
  searchParams,
}: {
  searchParams: Promise<{ mitraId?: string }>;
}) {
  await requirePermissionPage("kerja-sama:manage");
  const { mitraId } = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Tambah Naskah</h1>
        <p className="text-sm text-muted-foreground">Berkas naskah bisa diunggah setelah naskah ini disimpan.</p>
      </header>
      <NaskahForm mitraIdAwal={mitraId} />
    </div>
  );
}