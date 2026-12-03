"use client";

import Link from "next/link";
import { CalendarIcon, FileIcon, PencilIcon, Trash2Icon, UsersIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { MasaBerlaku, NaskahAdmin } from "@/types";

import { BerkasKodeButton } from "./berkas-kode-dialog";

const MASA_VARIANT: Record<
  MasaBerlaku,
  { variant: "default" | "destructive" | "secondary" | "outline"; className?: string }
> = {
  Draft: { variant: "secondary" },
  "Belum Mulai": { variant: "outline" },
  Berlaku: { variant: "default" },
  "Segera Berakhir": { variant: "outline", className: "border-amber-500/50 text-amber-600" },
  Berakhir: { variant: "destructive" },
  Dibatalkan: { variant: "secondary" },
};

function formatTanggal(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type NaskahCardProps = {
  naskah: NaskahAdmin;
  onDelete: () => void;
  isDeleting: boolean;
};

export function NaskahCard({ naskah, onDelete, isDeleting }: NaskahCardProps) {
  const masa = MASA_VARIANT[naskah.masaBerlaku];

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 transition-colors hover:ring-lime/40">
      {naskah.preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={naskah.preview} alt={naskah.judul} className="h-28 w-full object-cover" />
      )}

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="outline" className="shrink-0 font-mono text-[10px] uppercase tracking-wider">
            {naskah.jenis}
          </Badge>
          <Badge variant={masa.variant} className={masa.className}>
            {naskah.masaBerlaku}
          </Badge>
        </div>

        <div>
          <p className="line-clamp-2 font-heading text-sm font-semibold leading-snug">{naskah.judul}</p>
          <p className="truncate text-xs text-muted-foreground">{naskah.mitraNama}</p>
        </div>

        <div className="mt-auto flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarIcon className="size-3 shrink-0" />
          <span>
            {formatTanggal(naskah.mulai)} – {naskah.berakhir ? formatTanggal(naskah.berakhir) : "Tanpa batas"}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t px-4 py-2.5">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <UsersIcon className="size-3.5" /> {naskah.jumlahKegiatan} Kegiatan
          </span>
          <span className="flex items-center gap-1">
            <FileIcon className="size-3.5" /> {naskah.berkas.length} Berkas
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <BerkasKodeButton naskah={naskah} />
          <Link
            href={`/dashboard/kerja-sama/naskah/${naskah.id}/edit`}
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