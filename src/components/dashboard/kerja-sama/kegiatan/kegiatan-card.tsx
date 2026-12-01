"use client";

import Link from "next/link";
import { CalendarIcon, PencilIcon, Trash2Icon, UsersIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { KegiatanAdmin, StatusKegiatan } from "@/types";

const STATUS_VARIANT: Record<StatusKegiatan, "default" | "destructive" | "secondary" | "outline"> = {
  Direncanakan: "outline",
  Berjalan: "default",
  Selesai: "secondary",
  Dibatalkan: "destructive",
};

function formatTanggal(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type KegiatanCardProps = {
  kegiatan: KegiatanAdmin;
  onDelete: () => void;
  isDeleting: boolean;
};

export function KegiatanCard({ kegiatan, onDelete, isDeleting }: KegiatanCardProps) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 transition-colors hover:ring-lime/40">
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="outline" className="shrink-0">
            {kegiatan.bidang}
          </Badge>
          <Badge variant={STATUS_VARIANT[kegiatan.status]}>{kegiatan.status}</Badge>
        </div>

        <div>
          <p className="line-clamp-2 font-heading text-sm font-semibold leading-snug">{kegiatan.judul}</p>
          <p className="truncate text-xs text-muted-foreground">
            {kegiatan.mitraNama} · {kegiatan.naskahJenis} — {kegiatan.naskahJudul}
          </p>
        </div>

        {kegiatan.bentuk && (
          <Badge variant="outline" className="w-fit text-xs font-normal">
            {kegiatan.bentuk.nama}
          </Badge>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <CalendarIcon className="size-3 shrink-0" />
            <span>
              {formatTanggal(kegiatan.tanggalMulai)}
              {kegiatan.tanggalSelesai ? ` – ${formatTanggal(kegiatan.tanggalSelesai)}` : ""}
            </span>
          </div>
          {kegiatan.jumlahPeserta !== null && (
            <div className="flex items-center gap-1">
              <UsersIcon className="size-3 shrink-0" />
              <span>{kegiatan.jumlahPeserta}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t px-4 py-2.5">
        <span className="text-xs text-muted-foreground">
          TA {kegiatan.tahunAkademik}
          {!kegiatan.tampilPublik && " · Draft"}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href={`/dashboard/kerja-sama/kegiatan/${kegiatan.id}/edit`}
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