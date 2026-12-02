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
        <div className="flex items-center justify-center gap-3 pt-2 text-xs">
          <span className="flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 font-medium text-lime">
            <span className="flex size-4 items-center justify-center rounded-full bg-lime/30 text-[10px]">1</span>
            Data Naskah
          </span>
          <span className="h-px w-6 bg-border" />
          <span className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-muted-foreground">
            <span className="flex size-4 items-center justify-center rounded-full bg-background text-[10px]">2</span>
            Berkas &amp; Kode (terbuka otomatis setelah disimpan)
          </span>
        </div>
      </header>
      <NaskahForm mitraIdAwal={mitraId} />
    </div>
  );
}