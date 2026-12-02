"use client"

import Link from "next/link"
import { CalendarDays, ListTodo, MapPin, MoreVertical, Pencil, Trash2 } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { getInitials } from "@/lib/initials"
import { KATEGORI_AGENDA_LABEL, type AgendaAdmin, type StatusAgenda } from "@/types"

type AgendaCardProps = {
  agenda: AgendaAdmin
  isDeleting: boolean
  onRequestDelete: (id: string) => void
}

const STATUS_BADGE: Record<StatusAgenda, string> = {
  Direncanakan: "border-slate-400/40 bg-slate-950/70 text-slate-200",
  Berjalan: "border-cyan-400/50 bg-cyan-950/70 text-cyan-300 shadow-[0_0_12px_-2px_rgba(34,211,238,0.6)]",
  Selesai: "border-emerald-400/40 bg-emerald-950/70 text-emerald-300",
  Dibatalkan: "border-rose-500/40 bg-rose-950/70 text-rose-300",
}

function formatTanggal(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

function formatRentangTanggal(mulai: string, selesai: string | null) {
  if (!selesai || selesai === mulai) return formatTanggal(mulai)
  return `${formatTanggal(mulai)} – ${formatTanggal(selesai)}`
}

function formatRelatif(iso: string) {
  const diffMenit = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (diffMenit < 1) return "baru saja"
  if (diffMenit < 60) return `${diffMenit} menit lalu`
  const diffJam = Math.round(diffMenit / 60)
  if (diffJam < 24) return `${diffJam} jam lalu`
  const diffHari = Math.round(diffJam / 24)
  if (diffHari < 30) return `${diffHari} hari lalu`
  const diffBulan = Math.round(diffHari / 30)
  if (diffBulan < 12) return `${diffBulan} bulan lalu`
  return `${Math.round(diffBulan / 12)} tahun lalu`
}

export function AgendaCard({ agenda, isDeleting, onRequestDelete }: AgendaCardProps) {
  const pernahDiedit = agenda.updatedAt !== agenda.createdAt && agenda.updatedBy
  const pengubahTerakhir = pernahDiedit ? agenda.updatedBy : agenda.createdBy
  const labelPengubah = pernahDiedit ? "Diubah" : "Dibuat"
  const waktuPengubah = pernahDiedit ? agenda.updatedAt : agenda.createdAt

  return (
    <Card className="group overflow-hidden rounded-2xl p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(56,225,255,0.2),0_20px_40px_-18px_rgba(56,225,255,0.35)]">
      {/* Banner */}
      <div className="relative aspect-video w-full overflow-hidden bg-linear-to-br from-primary/15 via-background to-background">
        {agenda.gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={agenda.gambar}
            alt={agenda.judul}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <CalendarDays className="size-10 text-primary/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/0 to-black/40" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className={`backdrop-blur ${STATUS_BADGE[agenda.status]}`}>
              {agenda.status}
            </Badge>
            {!agenda.tampilPublik && (
              <Badge variant="outline" className="border-white/20 bg-black/60 text-white/80 backdrop-blur">
                Draft
              </Badge>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 shrink-0 bg-black/40 text-white backdrop-blur hover:bg-black/60 hover:text-white"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem render={<Link href={`/dashboard/agenda/${agenda.id}/edit`} />}>
                <Pencil className="size-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" disabled={isDeleting} onClick={() => onRequestDelete(agenda.id)}>
                <Trash2 className="size-4" /> Hapus
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="absolute bottom-3 left-3">
          <Badge variant="outline" className="border-white/20 bg-black/50 text-white/90 backdrop-blur">
            {KATEGORI_AGENDA_LABEL[agenda.kategori]}
          </Badge>
          {agenda.unggulan && (
            <Badge variant="outline" className="ml-1.5 border-primary/40 bg-primary/20 text-primary backdrop-blur">
              Unggulan
            </Badge>
          )}
        </div>
      </div>

      {/* Konten */}
      <CardContent className="space-y-2.5">
        <p className="truncate text-sm font-medium leading-snug">{agenda.judul}</p>
        <p className="line-clamp-2 text-xs text-muted-foreground">{agenda.ringkasan}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {formatRentangTanggal(agenda.tanggalMulai, agenda.tanggalSelesai)}
          </span>
          <span className="flex min-w-0 items-center gap-1 truncate">
            <MapPin className="size-3.5" />
            {agenda.lokasi}
          </span>
          {agenda.jadwal.length > 0 && (
            <span className="flex items-center gap-1">
              <ListTodo className="size-3.5" />
              {agenda.jadwal.length} sesi
            </span>
          )}
        </div>

        {pengubahTerakhir && (
          <div className="flex items-center gap-2 border-t border-white/5 py-2.5">
            <Avatar className="size-5 shrink-0 ring-1 ring-white/10">
              {pengubahTerakhir.foto && <AvatarImage src={pengubahTerakhir.foto} alt={pengubahTerakhir.nama} />}
              <AvatarFallback className="bg-primary/15 text-[9px] text-primary">
                {getInitials(pengubahTerakhir.nama)}
              </AvatarFallback>
            </Avatar>
            <p className="truncate text-xs text-muted-foreground">
              {labelPengubah} <span className="text-foreground/80">{pengubahTerakhir.nama}</span> ·{" "}
              {formatRelatif(waktuPengubah)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/** Niru bentuk AgendaCard (rasio banner, jumlah baris) biar loading -> data nggak "lompat". */
export function AgendaCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-2xl p-0">
      <Skeleton className="aspect-video w-full rounded-none" />
      <CardContent className="space-y-2.5 pt-4">
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-4/5" />
        <div className="flex gap-3 pt-0.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-14" />
        </div>
        <div className="flex items-center gap-2 border-t border-white/5 pt-2.5">
          <Skeleton className="size-5 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
      </CardContent>
    </Card>
  )
}