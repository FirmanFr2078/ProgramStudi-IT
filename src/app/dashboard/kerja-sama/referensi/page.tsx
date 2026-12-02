import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { KategoriMitraManager } from "@/components/dashboard/kerja-sama/referensi/kategori-mitra-manager";
import { BentukManager } from "@/components/dashboard/kerja-sama/referensi/bentuk-manager";
import { BackToOverview } from "@/components/dashboard/kerja-sama/back-to-overview";

export const metadata: Metadata = { title: "Referensi Kerja Sama" };

export default async function ReferensiPage() {
  await requirePermissionPage("kerja-sama:manage");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <BackToOverview />
        
        <h1 className="text-2xl font-extrabold">Referensi Kerja Sama</h1>
        <p className="text-sm text-muted-foreground">
          Kelola kategori mitra dan bentuk kerja sama yang dipakai di form Mitra, Naskah, dan Kegiatan.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <KategoriMitraManager />
        <BentukManager />
      </div>
    </div>
  );
}