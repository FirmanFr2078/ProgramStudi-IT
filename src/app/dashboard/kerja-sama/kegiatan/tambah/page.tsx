import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { KegiatanForm } from "@/components/dashboard/kerja-sama/kegiatan/kegiatan-form";

export const metadata: Metadata = { title: "Tambah Kegiatan" };

export default async function TambahKegiatanPage({
  searchParams,
}: {
  searchParams: Promise<{ mitraId?: string; kerjaSamaId?: string }>;
}) {
  await requirePermissionPage("kerja-sama:manage");
  const { mitraId, kerjaSamaId } = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Tambah Kegiatan</h1>
        <p className="text-sm text-muted-foreground">Catat kegiatan baru untuk sebuah naskah.</p>
      </header>
      <KegiatanForm mitraIdAwal={mitraId} kerjaSamaIdAwal={kerjaSamaId} />
    </div>
  );
}