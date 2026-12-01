"use client"

import Link from "next/link"
import { CalendarDays, ListTodo, MapPin, MoreVertical, Pencil, Trash2 } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getInitials } from "@/lib/initials"
import type { EventAdmin, StatusEvent } from "@/types"

type EventCardProps = {
  event: EventAdmin
  isDeleting: boolean
  onRequestDelete: (id: string) => void
}

const STATUS_BADGE: Record<StatusEvent, { label: string; variant: "secondary" | "default" | "destructive" | "outline" }> = {
  Direncanakan: { label: "Direncanakan", variant: "outline" },
  Berjalan: { label: "Berjalan", variant: "default" },
  Selesai: { label: "Selesai", variant: "secondary" },
  Dibatalkan: { label: "Dibatalkan", variant: "destructive" },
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

export function EventCard({ event, isDeleting, onRequestDelete }: EventCardProps) {
  const statusBadge = STATUS_BADGE[event.status]
  // "Diubah oleh" cuma tampil kalau memang pernah ada perubahan setelah dibuat.
  const pernahDiedit = event.updatedAt !== event.createdAt && event.updatedBy

  return (
    <Card className="flex-row overflow-hidden p-0">
      {/* Kolom kiri: siapa buat & siapa ubah */}
      <div className="flex w-36 shrink-0 flex-col justify-center gap-3 border-r bg-muted/30 px-3 py-4">
        {event.createdBy && (
          <div className="flex items-center gap-2">
            <Avatar className="size-7 shrink-0">
              <AvatarFallback className="text-[10px]">{getInitials(event.createdBy.nama)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 text-xs leading-tight">
              <p className="truncate font-medium">{event.createdBy.nama}</p>
              <p className="text-muted-foreground">Dibuat · {formatRelatif(event.createdAt)}</p>
            </div>
          </div>
        )}
        {pernahDiedit && event.updatedBy && (
          <div className="flex items-center gap-2">
            <Avatar className="size-7 shrink-0">
              <AvatarFallback className="text-[10px]">{getInitials(event.updatedBy.nama)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 text-xs leading-tight">
              <p className="truncate font-medium">{event.updatedBy.nama}</p>
              <p className="text-muted-foreground">Diubah · {formatRelatif(event.updatedAt)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Kolom kanan: isi event */}
      <CardContent className="flex min-w-0 flex-1 gap-3 py-3 pr-3">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
          {event.gambar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.gambar} alt={event.judul} className="h-full w-full object-cover" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="outline">{event.kategori}</Badge>
                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                {!event.tampilPublik && <Badge variant="secondary">Draft</Badge>}
                {event.unggulan && <Badge variant="default">Unggulan</Badge>}
              </div>
              <p className="truncate font-medium leading-snug">{event.judul}</p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8 shrink-0">
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/event/${event.id}/edit`}>
                    <Pencil className="size-4" /> Edit
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={() => onRequestDelete(event.id)}
                >
                  <Trash2 className="size-4" /> Hapus
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="line-clamp-2 text-sm text-muted-foreground">{event.ringkasan}</p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" />
              {formatRentangTanggal(event.tanggalMulai, event.tanggalSelesai)}
            </span>
            <span className="flex items-center gap-1 truncate">
              <MapPin className="size-3.5" />
              {event.lokasi}
            </span>
            {event.jadwal.length > 0 && (
              <span className="flex items-center gap-1">
                <ListTodo className="size-3.5" />
                {event.jadwal.length} sesi
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}