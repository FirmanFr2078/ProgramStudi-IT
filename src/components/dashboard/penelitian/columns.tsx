"use client"

import Link from "next/link"
import { createColumnHelper } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { RisetAdmin } from "@/types"

import type { PenelitianTableFeatures } from "./data-table-features"
import { DragHandleCell } from "./row-drag-handle"

const columnHelper = createColumnHelper<PenelitianTableFeatures, RisetAdmin>()

type ColumnsOptions = {
  /** True selagi ada kata kunci pencarian aktif -- lihat catatan di penelitian-list-view.tsx. */
  dragDisabled: boolean
  onMintaHapus: (item: RisetAdmin) => void
}

export function getPenelitianColumns({ dragDisabled, onMintaHapus }: ColumnsOptions) {
  return columnHelper.columns([
    columnHelper.display({
      id: "drag",
      header: () => null,
      cell: () => <DragHandleCell disabled={dragDisabled} />,
    }),
    columnHelper.display({
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllRowsSelected()}
          indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
          onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
          aria-label="Pilih semua"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Pilih baris"
        />
      ),
    }),
    columnHelper.accessor("judul", {
      header: "Judul",
      cell: ({ row }) => (
        <div className="space-y-0.5" title={row.original.judul}>
          <p className="truncate leading-snug font-medium">{row.original.judul}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.skema}</p>
        </div>
      ),
    }),
    columnHelper.accessor("ketua", {
      header: "Ketua & Anggota",
      cell: ({ row }) => (
        <div className="space-y-0.5 text-sm" title={row.original.ketua}>
          <p className="truncate">{row.original.ketua}</p>
          {row.original.anggota.length > 0 && (
            <p className="text-xs text-muted-foreground">+{row.original.anggota.length} anggota</p>
          )}
        </div>
      ),
    }),
    columnHelper.accessor("tahun", {
      header: "Tahun",
      cell: ({ row }) => <Badge variant="outline">{row.original.tahun}</Badge>,
    }),
    columnHelper.accessor("sumberDana", {
      header: "Sumber Dana",
      cell: ({ row }) => (
        <p className="truncate text-sm" title={row.original.sumberDana}>
          {row.original.sumberDana}
        </p>
      ),
    }),
    columnHelper.accessor("tampilPublik", {
      header: "Tampil",
      cell: ({ row }) =>
        row.original.tampilPublik ? (
          <Badge variant="default">Publik</Badge>
        ) : (
          <Badge variant="secondary">Draft</Badge>
        ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
              <span className="sr-only">Buka menu</span>
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem render={<Link href={`/dashboard/penelitian/${item.id}/edit`} />}>
                <Pencil className="size-4" />
                Ubah
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onMintaHapus(item)}>
                <Trash2 className="size-4" />
                Hapus
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    }),
  ])
}