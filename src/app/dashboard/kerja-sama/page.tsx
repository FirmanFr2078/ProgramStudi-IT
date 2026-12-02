import type { Metadata } from "next";
import Link from "next/link";
import { Building2Icon, CalendarIcon, FileTextIcon, ListTreeIcon } from "lucide-react";

import { requirePermissionPage } from "@/lib/auth";

export const metadata: Metadata = { title: "Kerja Sama" };

const MENU = [
  {
    href: "/dashboard/kerja-sama/mitra",
    icon: Building2Icon,
    title: "Mitra",
    desc: "Institusi, perusahaan, atau lembaga yang bekerja sama.",
  },
  {
    href: "/dashboard/kerja-sama/naskah",
    icon: FileTextIcon,
    title: "Naskah",
    desc: "LoI, MoU, PKS, IA, dan Addendum untuk tiap mitra.",
  },
  {
    href: "/dashboard/kerja-sama/kegiatan",
    icon: CalendarIcon,
    title: "Kegiatan",
    desc: "Realisasi kegiatan dari naskah yang berlaku.",
  },
  {
  href: "/dashboard/kerja-sama/referensi",
  icon: ListTreeIcon,
  title: "Referensi",
  desc: "Kategori mitra dan bentuk kerja sama.",
  },
] as const;

export default async function KerjaSamaPage() {
  await requirePermissionPage("kerja-sama:manage");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Kerja Sama</h1>
        <p className="text-sm text-muted-foreground">
          Kelola mitra, naskah, dan kegiatan kerja sama program studi.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {MENU.map(({ href, icon: Icon, title, desc }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col gap-3 rounded-2xl border bg-card p-5 transition-colors hover:border-lime"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-lime/15 group-hover:text-lime">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-semibold">{title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}