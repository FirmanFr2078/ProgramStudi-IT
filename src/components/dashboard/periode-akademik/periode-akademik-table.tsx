"use client"

import { useState } from "react"
import { CheckCircle2Icon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { usePeriodeAkademikList } from "@/hooks/dashboard/periode-akademik/use-periode-akademik-list"
import { usePagination } from "@/hooks/use-pagination"
import { useTableFilter } from "@/hooks/use-table-filter"
import type { PeriodeAkademikAdmin } from "@/types"

import { PeriodeAkademikFormDialog } from "./periode-akademik-form-dialog"

const HEAD_BASE = "text-xs font-semibold tracking-wide text-muted-foreground uppercase"

export function PeriodeAkademikTable() {
  const { data, isLoading, errorMessage, deletingId, activatingId, deletePeriode, aktifkanPeriode, upsert } =
    usePeriodeAkademikList()
  const { query, setQuery, filtered } = useTableFilter({
    data,
    searchableFields: (item) => [item.tahunAjaran, item.semester],
  })
  const pagination = usePagination({ totalItems: filtered.length })
  const pageItems = filtered.slice(pagination.startIndex, pagination.endIndex)

  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<PeriodeAkademikAdmin | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PeriodeAkademikAdmin | null>(null)

  function openCreate() {
    setEditing(null)
    setDialogMode("create")
  }

  function openEdit(item: PeriodeAkademikAdmin) {
    setEditing(item)
    setDialogMode("edit")
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deletePeriode(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari tahun ajaran atau semester..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              pagination.reset()
            }}
            className="pl-8"
          />
        </div>
        <Button type="button" onClick={openCreate} className="ml-auto">
          <PlusIcon /> Tambah Periode
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card/40">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn(HEAD_BASE, "pl-6 text-center")}>Tahun ajaran</TableHead>
              <TableHead className={cn(HEAD_BASE, "text-center")}>Semester</TableHead>
              <TableHead className={cn(HEAD_BASE, "text-center")}>Status</TableHead>
              <TableHead className={cn(HEAD_BASE, "pr-6 text-center")}>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm whitespace-normal text-muted-foreground">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : pageItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm whitespace-normal text-muted-foreground">
                  {query ? "Tidak ada periode yang cocok dengan pencarian." : "Belum ada periode akademik."}
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="py-3 pl-6 text-center font-medium">{item.tahunAjaran}</TableCell>
                  <TableCell className="py-3 text-center">
                    <Badge variant="secondary">{item.semester}</Badge>
                  </TableCell>
                  <TableCell className="py-3 text-center">
                    {item.aktif ? (
                      <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600">
                        Aktif
                      </Badge>
                    ) : (
                      <Badge variant="outline">Nonaktif</Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3 pr-6">
                    <div className="flex justify-center gap-1">
                      {!item.aktif && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Jadikan ${item.tahunAjaran} ${item.semester} sebagai periode aktif`}
                          title="Jadikan periode aktif"
                          disabled={activatingId === item.id}
                          onClick={() => aktifkanPeriode(item.id)}
                        >
                          <CheckCircle2Icon />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${item.tahunAjaran} ${item.semester}`}
                        title="Edit periode"
                        onClick={() => openEdit(item)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Hapus ${item.tahunAjaran} ${item.semester}`}
                        title="Hapus periode"
                        disabled={deletingId === item.id}
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Halaman {pagination.page} dari {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={pagination.prevPage} disabled={pagination.page <= 1}>
              Sebelumnya
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={pagination.nextPage}
              disabled={pagination.page >= pagination.totalPages}
            >
              Selanjutnya
            </Button>
          </div>
        </div>
      )}

      {dialogMode && (
        <PeriodeAkademikFormDialog
          key={editing?.id ?? "create"}
          open
          onOpenChange={(value) => {
            if (!value) setDialogMode(null)
          }}
          initial={dialogMode === "edit" ? (editing ?? undefined) : undefined}
          onSaved={(data) => {
            upsert(data)
            setDialogMode(null)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title={`Hapus periode "${deleteTarget?.tahunAjaran ?? ""} ${deleteTarget?.semester ?? ""}"?`}
        description="Kalau periode ini masih punya jadwal atau tanggal penting, penghapusan akan ditolak server -- hapus/pindahkan data itu dulu."
        onConfirm={confirmDelete}
        isLoading={deletingId === deleteTarget?.id}
      />
    </div>
  )
}