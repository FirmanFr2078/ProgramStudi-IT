import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { MitraForm } from "@/components/dashboard/kerja-sama/mitra/mitra-form";

export const metadata: Metadata = { title: "Tambah Mitra" };

export default async function TambahMitraPage() {
  await requirePermissionPage("kerja-sama:manage");

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Tambah Mitra</h1>
        <p className="text-sm text-muted-foreground">Daftarkan mitra kerja sama baru.</p>
      </header>
      <MitraForm />
    </div>
  );
}