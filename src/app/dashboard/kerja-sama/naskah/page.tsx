import type { Metadata } from "next";

import { requirePermissionPage } from "@/lib/auth";
import { NaskahListView } from "@/components/dashboard/kerja-sama/naskah/naskah-list-view";
import { BackToOverview } from "@/components/dashboard/kerja-sama/back-to-overview";

export const metadata: Metadata = { title: "Naskah Kerja Sama" };

export default async function NaskahPage({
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
        
        <h1 className="text-2xl font-extrabold">Naskah Kerja Sama</h1>
        <p className="text-sm text-muted-foreground">
          Kelola LoI, MoU, PKS, IA, dan Addendum untuk setiap mitra.
        </p>
      </div>
      <NaskahListView mitraIdAwal={mitraId} />
    </div>
  );
}