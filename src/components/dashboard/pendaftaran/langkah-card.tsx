"use client"

import { ArrowDownIcon, ArrowUpIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResourceCard } from "@/components/dashboard/shared/resource-card/resource-card"
import type { LangkahAdmin } from "@/types"

type LangkahCardProps = {
  item: LangkahAdmin
  index: number
  isFirst: boolean
  isLast: boolean
  isMoving: boolean
  onEdit: () => void
  onDelete: () => void
  onMove: (direction: -1 | 1) => void
}

export function LangkahCard({ item, index, isFirst, isLast, isMoving, onEdit, onDelete, onMove }: LangkahCardProps) {
  return (
    <ResourceCard
      title={
        <span className="flex items-center gap-2">
          <Badge variant="secondary" className="shrink-0">
            {index + 1}
          </Badge>
          {item.judul}
        </span>
      }
      description={item.deskripsi}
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
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.judul}`} onClick={onEdit}>
            <PencilIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${item.judul}`} onClick={onDelete}>
            <Trash2Icon />
          </Button>
        </div>
      }
    />
  )
}