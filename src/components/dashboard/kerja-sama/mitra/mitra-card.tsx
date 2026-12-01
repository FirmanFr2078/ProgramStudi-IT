"use client";

import Link from "next/link";
import { Building2Icon, MapPinIcon, PencilIcon, StarIcon, Trash2Icon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { MitraAdmin, StatusMitra } from "@/types";

const STATUS_VARIANT: Record<StatusMitra, "default" | "destructive" | "secondary" | "outline"> = {
  Aktif: "default",
  Berakhir: "destructive",
  "Belum Aktif": "secondary",
  "Tanpa Naskah": "outline",
};

type MitraCardProps = {
  mitra: MitraAdmin;
  onDelete: () => void;
  isDeleting: boolean;
};

export function MitraCard({ mitra, onDelete, isDeleting }: MitraCardProps) {
  const initial = mitra.nama.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 transition-colors hover:ring-lime/40">
      <div className="flex items-start gap-3 p-4">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
          {mitra.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mitra.logo} alt={mitra.nama} className="size-full object-cover" />
          ) : (
            <span className="font-heading text-lg font-bold text-muted-foreground">{initial}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-semibold leading-snug">{mitra.nama}</p>
              {mitra.namaSingkat && (
                <p className="truncate text-xs text-muted-foreground">{mitra.namaSingkat}</p>
              )}
            </div>
            <Badge variant={STATUS_VARIANT[mitra.status]} className="shrink-0">
              {mitra.status}
            </Badge>
          </div>

          <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPinIcon className="size-3 shrink-0" />
            <span className="truncate">
              {mitra.kota ? `${mitra.kota}, ${mitra.negara}` : mitra.negara}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-3">
        <p className="line-clamp-2 text-sm text-muted-foreground">{mitra.ringkasan}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 px-4 pb-4">
        <Badge variant="outline">{mitra.kategori}</Badge>
        <Badge variant="outline">{mitra.tingkat}</Badge>
        {mitra.unggulan && (
          <Badge variant="outline" className="gap-1 text-lime">
            <StarIcon className="size-3 fill-lime" /> Unggulan
          </Badge>
        )}
        {!mitra.tampilPublik && <Badge variant="outline">Draft</Badge>}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <Building2Icon className="size-3.5 shrink-0" />
          <span className="truncate">{mitra.jumlahNaskah} naskah</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href={`/dashboard/kerja-sama/mitra/${mitra.id}/edit`}
            className={buttonVariants({ variant: "ghost", size: "icon-xs" })}
          >
            <PencilIcon />
          </Link>
          <Button variant="ghost" size="icon-xs" disabled={isDeleting} onClick={onDelete}>
            <Trash2Icon />
          </Button>
        </div>
      </div>
    </div>
  );
}