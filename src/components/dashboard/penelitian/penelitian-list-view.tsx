"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, Trash2 } from "lucide-react"
import type { RowSelectionState } from "@tanstack/react-table"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { usePenelitianList } from "@/hooks/dashboard/riset/use-penelitian-list"
import type { RisetAdmin } from "@/types"

import { getPenelitianColumns } from "./columns"
import { PenelitianDataTable } from "./data-table"

export function PenelitianListView() {
  const { data, isLoading, errorMessage, deletingId, deletePenelitian, reorderPenelitian } =
    usePenelitianList()

  const [pencarian, setPencarian] = useState("")
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [akanDihapus, setAkanDihapus] = useState<RisetAdmin | null>(null)
  const [konfirmasiHapusMasal, setKonfirmasiHapusMasal] = useState(false)
  const [sedangHapusMasal, setSedangHapusMasal] = useState(false)

  const kataKunci = pencarian.trim().toLowerCase()
  const dataTertampil = useMemo(() => {
    if (!kataKunci) return data
    return data.filter(
      (item) => item.judul.toLowerCase().includes(kataKunci) || item.ketua.toLowerCase().includes(kataKunci),
    )
  }, [data, kataKunci])

  // Drag cuma masuk akal kalau daftar yang kelihatan = SELURUH data (urutan
  // asli). Begitu disaring pencarian, drag dimatikan dulu -- kalau tidak,
  // urutan yang dikirim ke server cuma mewakili baris yang kelihatan, dan itu
  // bisa mengacaukan posisi data lain yang sedang disembunyikan oleh filter.
  const dragDisabled = kataKunci.length > 0

  const idTerpilih = Object.keys(rowSelection).filter((id) => rowSelection[id])

  const columns = useMemo(
    () => getPenelitianColumns({ dragDisabled, onMintaHapus: setAkanDihapus }),
    [dragDisabled],
  )

  async function konfirmasiHapusSatu() {
    if (!akanDihapus) return
    const berhasil = await deletePenelitian(akanDihapus.id)
    if (berhasil) setAkanDihapus(null)
  }

  async function konfirmasiHapusBanyak() {
    setSedangHapusMasal(true)
    for (const id of idTerpilih) {
      await deletePenelitian(id)
    }
    setSedangHapusMasal(false)
    setRowSelection({})
    setKonfirmasiHapusMasal(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          placeholder="Cari judul atau ketua..."
          value={pencarian}
          onChange={(event) => setPencarian(event.target.value)}
          className="max-w-sm"
        />

        <div className="flex items-center gap-2">
          {idTerpilih.length > 0 && (
            <Button variant="destructive" size="sm" onClick={() => setKonfirmasiHapusMasal(true)}>
              <Trash2 className="size-4" />
              Hapus ({idTerpilih.length})
            </Button>
          )}
          <Button
            render={<Link href="/dashboard/penelitian/tambah" />}
            nativeButton={false}
            size="sm"
          >
            <Plus className="size-4" />
            Tambah Penelitian
          </Button>
        </div>
      </div>

      {dragDisabled && (
        <p className="text-xs text-muted-foreground">
          Hapus kata kunci pencarian untuk bisa mengubah urutan tampil lewat drag.
        </p>
      )}

      {errorMessage && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <PenelitianDataTable
          columns={columns}
          data={dataTertampil}
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
          onReorder={reorderPenelitian}
          dragDisabled={dragDisabled}
        />
      )}

      <AlertDialog open={!!akanDihapus} onOpenChange={(open) => !open && setAkanDihapus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data ini?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{akanDihapus?.judul}&quot; akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={konfirmasiHapusSatu}
              disabled={deletingId === akanDihapus?.id}
            >
              {deletingId === akanDihapus?.id ? "Menghapus..." : "Ya, Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={konfirmasiHapusMasal} onOpenChange={setKonfirmasiHapusMasal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {idTerpilih.length} data terpilih?</AlertDialogTitle>
            <AlertDialogDescription>Tindakan ini tidak bisa dibatalkan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={konfirmasiHapusBanyak} disabled={sedangHapusMasal}>
              {sedangHapusMasal ? "Menghapus..." : "Ya, Hapus Semua"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}