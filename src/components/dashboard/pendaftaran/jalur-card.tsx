"use client"

import { ArrowDownIcon, ArrowUpIcon, ExternalLinkIcon, EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import { ResourceCard } from "@/components/dashboard/shared/resource-card/resource-card"
import type { JalurAdmin } from "@/types"

type JalurCardProps = {
  item: JalurAdmin
  isFirst: boolean
  isLast: boolean
  isMoving: boolean
  isToggling: boolean
  onEdit: () => void
  onDelete: () => void
  onMove: (direction: -1 | 1) => void
  onToggleTampilPublik: () => void
}

export function JalurCard({
  item,
  isFirst,
  isLast,
  isMoving,
  isToggling,
  onEdit,
  onDelete,
  onMove,
  onToggleTampilPublik,
}: JalurCardProps) {
  return (
    <ResourceCard
      title={item.nama}
      description={item.deskripsi}
      footerLabel={item.createdBy?.nama ?? "Tidak diketahui"}
      footerActions={
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Naikkan urutan"
            disabled={isFirst || isMoving}
            onClick={() => onMove(-1)}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Turunkan urutan"
            disabled={isLast || isMoving}
            onClick={() => onMove(1)}
          >
            <ArrowDownIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={item.tampilPublik ? "Jadikan draft" : "Tampilkan ke publik"}
            title={item.tampilPublik ? "Jadikan draft" : "Tampilkan ke publik"}
            disabled={isToggling}
            onClick={onToggleTampilPublik}
          >
            {item.tampilPublik ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.nama}`} onClick={onEdit}>
            <PencilIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${item.nama}`} onClick={onDelete}>
            <Trash2Icon />
          </Button>
        </div>
      }
    >
      <CardContent className="flex flex-col gap-3">
        {item.tampilPublik ? (
          <Badge variant="secondary" className="w-fit bg-emerald-500/10 text-emerald-600">
            Tampil di publik
          </Badge>
        ) : (
          <Badge variant="outline" className="w-fit">
            Draft
          </Badge>
        )}

        {item.syarat.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {item.syarat.map((syarat) => (
              <li key={syarat} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                {syarat}
              </li>
            ))}
          </ul>
        )}

        {item.tautanDaftar && (
          <a
            href={item.tautanDaftar}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <ExternalLinkIcon className="size-3" /> Tautan pendaftaran
          </a>
        )}
      </CardContent>
    </ResourceCard>
  )
}