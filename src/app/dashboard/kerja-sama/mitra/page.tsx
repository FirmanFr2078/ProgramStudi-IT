import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { MitraListView } from "@/components/dashboard/kerja-sama/mitra/mitra-list-view";
import { BackToOverview } from "@/components/dashboard/kerja-sama/back-to-overview";

export const metadata: Metadata = { title: "Mitra Kerja Sama" };

export default async function MitraPage() {
  await requirePermissionPage("kerja-sama:manage");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <BackToOverview />

        <h1 className="text-2xl font-extrabold">Mitra Kerja Sama</h1>
        <p className="text-sm text-muted-foreground">
          Kelola daftar mitra institusi, perusahaan, atau lembaga yang bekerja sama.
        </p>
      </div>
      <MitraListView />
    </div>
  );
}