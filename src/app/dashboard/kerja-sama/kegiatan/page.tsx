import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { KegiatanListView } from "@/components/dashboard/kerja-sama/kegiatan/kegiatan-list-view";
import { BackToOverview } from "@/components/dashboard/kerja-sama/back-to-overview";

export const metadata: Metadata = { title: "Kegiatan Kerja Sama" };

export default async function KegiatanPage({
  searchParams,
}: {
  searchParams: Promise<{ mitraId?: string }>;
}) {
  await requirePermissionPage("kerja-sama:manage");
  const { mitraId } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <BackToOverview />
        
        <h1 className="text-2xl font-extrabold">Kegiatan Kerja Sama</h1>
        <p className="text-sm text-muted-foreground">Catat realisasi kegiatan dari tiap naskah kerja sama.</p>
      </div>
      <KegiatanListView mitraIdAwal={mitraId} />
    </div>
  );
}