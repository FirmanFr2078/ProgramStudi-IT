import type { Metadata } from "next";
import Link from "next/link";
import { Building2Icon, CalendarIcon, FileTextIcon, ListTreeIcon } from "lucide-react";

import { requirePermissionPage } from "@/lib/auth";
import { listNaskahAdmin } from "@/database/kerja-sama";
import { OverviewTabs } from "@/components/dashboard/kerja-sama/overview-tabs";

export const metadata: Metadata = { title: "Kerja Sama" };

const TAUTAN = [
  { href: "/dashboard/kerja-sama/referensi", icon: ListTreeIcon, title: "Referensi", desc: "Kategori mitra & bentuk kerja sama" },
  { href: "/dashboard/kerja-sama/mitra", icon: Building2Icon, title: "Mitra", desc: "Institusi yang diajak kerja sama" },
  { href: "/dashboard/kerja-sama/naskah", icon: FileTextIcon, title: "Naskah", desc: "LoI, MoU, PKS, IA, Addendum" },
  { href: "/dashboard/kerja-sama/kegiatan", icon: CalendarIcon, title: "Kegiatan", desc: "Realisasi dari naskah yang berjalan" },
] as const;

export default async function KerjaSamaPage() {
  await requirePermissionPage("kerja-sama:manage");
  const naskahList = await listNaskahAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold">Kerja sama</h1>
        <p className="mx-auto max-w-lg text-sm text-muted-foreground">
          Mitra, naskah, dan kegiatan kerja sama program studi.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TAUTAN.map(({ href, icon: Icon, title, desc }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col items-center gap-2 rounded-2xl border bg-card p-5 text-center transition-colors hover:border-lime"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-lime/15 group-hover:text-lime">
              <Icon className="size-5" />
            </span>
            <p className="font-heading text-sm font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </Link>
        ))}
      </div>

      <OverviewTabs naskahList={naskahList} />
    </div>
  );
}