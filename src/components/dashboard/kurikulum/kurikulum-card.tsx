"use client"

import { PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import { ResourceCard } from "@/components/dashboard/shared/resource-card/resource-card"
import type { KurikulumAdmin } from "@/types"

type KurikulumCardProps = {
  item: KurikulumAdmin
  onEdit: () => void
  onDelete: () => void
}

export function KurikulumCard({ item, onEdit, onDelete }: KurikulumCardProps) {
  const totalSks = item.mataKuliah.reduce((sum, mk) => sum + mk.sks, 0)
  const rentangAngkatan = item.angkatanSelesai
    ? `Angkatan ${item.angkatanMulai}\u2013${item.angkatanSelesai}`
    : `Angkatan ${item.angkatanMulai}\u2013sekarang`

  return (
    <ResourceCard
      title={item.nama}
      description={rentangAngkatan}
      footerLabel={item.createdBy?.nama ?? "Tidak diketahui"}
      footerActions={
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.nama}`} onClick={onEdit}>
            <PencilIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${item.nama}`} onClick={onDelete}>
            <Trash2Icon />
          </Button>
        </div>
      }
    >
      <CardContent className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">{item.mataKuliah.length} mata kuliah</Badge>
        <Badge variant="outline">{totalSks} total SKS</Badge>
      </CardContent>
    </ResourceCard>
  )
}