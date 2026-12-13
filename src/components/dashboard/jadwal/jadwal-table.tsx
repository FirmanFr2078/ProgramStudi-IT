"use client"

import { useState } from "react"
import { PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useJadwalList } from "@/hooks/dashboard/jadwal/use-jadwal-list"
import { usePeriodeAkademikList } from "@/hooks/dashboard/periode-akademik/use-periode-akademik-list"
import { usePagination } from "@/hooks/use-pagination"
import { useTableFilter } from "@/hooks/use-table-filter"
import type { JadwalAdmin } from "@/types"

import { JadwalFormDialog } from "./jadwal-form-dialog"

const HEAD_BASE = "text-xs font-semibold tracking-wide text-muted-foreground uppercase"

export function JadwalTable() {
  const { periodeId, selectPeriode, data, isLoading, errorMessage, deletingId, deleteJadwal, upsert } =
    useJadwalList()
  const { data: periodeOptions } = usePeriodeAkademikList()

  function periodeLabel(id: string) {
    const periode = periodeOptions.find((item) => item.id === id)
    return periode ? `${periode.tahunAjaran} ${periode.semester}` : "—"
  }

  const { query, setQuery, filtered } = useTableFilter({
    data,
    searchableFields: (item) => [item.mataKuliahNama, item.kelas, item.dosenNama ?? "", item.ruang],
  })
  const pagination = usePagination({ totalItems: filtered.length })
  const pageItems = filtered.slice(pagination.startIndex, pagination.endIndex)

  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<JadwalAdmin | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<JadwalAdmin | null>(null)

  // Default periode utk form TAMBAH: kalau filter lagi nunjuk periode
  // spesifik (bukan "Semua"), pakai itu; kalau filter "Semua", pakai periode
  // aktif; fallback periode pertama di daftar kalau nggak ada yang aktif.
  const defaultPeriodeId =
    (periodeId !== "all" && periodeId) || periodeOptions.find((item) => item.aktif)?.id || periodeOptions[0]?.id || ""

  function openCreate() {
    setEditing(null)
    setDialogMode("create")
  }

  function openEdit(item: JadwalAdmin) {
    setEditing(item)
    setDialogMode("edit")
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteJadwal(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Jadwal Kuliah</h1>
          <p className="text-sm text-muted-foreground">Kelola jadwal perkuliahan per periode akademik.</p>
        </div>
        <Button type="button" onClick={openCreate} disabled={!defaultPeriodeId}>
          <PlusIcon /> Tambah Jadwal
        </Button>
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Select value={periodeId} onValueChange={(value) => value && selectPeriode(value)}>
          <SelectTrigger className="w-56">
            <SelectValue
              placeholder={periodeId === "" ? "Memuat..." : "Filter periode"}
              items={[
                { value: "all", label: "Semua periode" },
                ...periodeOptions.map((periode) => ({
                  value: periode.id,
                  label: `${periode.tahunAjaran} ${periode.semester}${periode.aktif ? " \u00b7 Aktif" : ""}`,
                })),
              ]}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua periode</SelectItem>
            {periodeOptions.map((periode) => (
              <SelectItem key={periode.id} value={periode.id}>
                {periode.tahunAjaran} {periode.semester}
                {periode.aktif ? " \u00b7 Aktif" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative max-w-sm flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari mata kuliah, kelas, dosen, atau ruang..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              pagination.reset()
            }}
            className="pl-8"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card/40">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn(HEAD_BASE, "w-32 pl-6")}>Periode</TableHead>
              <TableHead className={cn(HEAD_BASE, "w-36")}>Hari &amp; Jam</TableHead>
              <TableHead className={HEAD_BASE}>Mata kuliah</TableHead>
              <TableHead className={cn(HEAD_BASE, "w-20 text-center")}>Kelas</TableHead>
              <TableHead className={cn(HEAD_BASE, "w-44")}>Dosen</TableHead>
              <TableHead className={cn(HEAD_BASE, "w-24 text-center")}>Ruang</TableHead>
              <TableHead className={cn(HEAD_BASE, "w-24 pr-6 text-center")}>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm whitespace-normal text-muted-foreground">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : pageItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm whitespace-normal text-muted-foreground">
                  {query ? "Tidak ada jadwal yang cocok dengan pencarian." : "Belum ada jadwal di periode ini."}
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="py-3 pl-6 text-sm whitespace-nowrap text-muted-foreground">
                    {periodeLabel(item.periodeId)}
                  </TableCell>
                  <TableCell className="py-3 whitespace-nowrap">
                    {item.hari}, {item.jamMulai}–{item.jamSelesai}
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="font-medium">{item.mataKuliahNama}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.mataKuliahKode ?? "—"} · {item.sks} SKS
                      {item.mataKuliahKurikulumNama && ` · ${item.mataKuliahKurikulumNama}`}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-center">{item.kelas}</TableCell>
                  <TableCell className="py-3">
                    {item.dosenNama ?? <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="py-3 text-center">{item.ruang}</TableCell>
                  <TableCell className="py-3 pr-6">
                    <div className="flex justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit jadwal ${item.mataKuliahNama}`}
                        onClick={() => openEdit(item)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Hapus jadwal ${item.mataKuliahNama}`}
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

      {dialogMode && defaultPeriodeId && (
        <JadwalFormDialog
          key={editing?.id ?? "create"}
          open
          defaultPeriodeId={defaultPeriodeId}
          periodeOptions={periodeOptions}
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
        title={`Hapus jadwal "${deleteTarget?.mataKuliahNama ?? ""}" kelas ${deleteTarget?.kelas ?? ""}?`}
        description="Baris jadwal ini akan dihapus permanen, bukan diarsip."
        onConfirm={confirmDelete}
        isLoading={deletingId === deleteTarget?.id}
      />
    </div>
  )
}