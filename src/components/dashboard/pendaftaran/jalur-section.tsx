"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { JalurCard } from "@/components/dashboard/pendaftaran/jalur-card"
import { JalurFormDialog } from "@/components/dashboard/pendaftaran/jalur-form-dialog"
import { useJalurList } from "@/hooks/dashboard/pendaftaran/use-jalur-list"
import type { JalurAdmin } from "@/types"

export function JalurSection() {
  const {
    data,
    isLoading,
    errorMessage,
    deletingId,
    togglingId,
    movingId,
    deleteJalur,
    moveJalur,
    toggleTampilPublik,
    upsert,
  } = useJalurList()

  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<JalurAdmin | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<JalurAdmin | null>(null)

  function openCreate() {
    setEditing(null)
    setDialogMode("create")
  }

  function openEdit(item: JalurAdmin) {
    setEditing(item)
    setDialogMode("edit")
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteJalur(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Jalur Pendaftaran</h2>
          <p className="text-sm text-muted-foreground">
            Reguler, Prestasi, Mandiri, dsb -- lengkap dengan tautan pendaftarannya.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <PlusIcon /> Tambah Jalur
        </Button>
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {isLoading ? (
        <p className="rounded-2xl border py-16 text-center text-sm text-muted-foreground">Memuat data...</p>
      ) : data.length === 0 ? (
        <p className="rounded-2xl border py-16 text-center text-sm text-muted-foreground">
          Belum ada jalur pendaftaran.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((item, index) => (
            <JalurCard
              key={item.id}
              item={item}
              isFirst={index === 0}
              isLast={index === data.length - 1}
              isMoving={movingId === item.id}
              isToggling={togglingId === item.id}
              onEdit={() => openEdit(item)}
              onDelete={() => setDeleteTarget(item)}
              onMove={(direction) => moveJalur(item, direction)}
              onToggleTampilPublik={() => toggleTampilPublik(item)}
            />
          ))}
        </div>
      )}

      {dialogMode && (
        <JalurFormDialog
          key={editing?.id ?? "create"}
          open
          onOpenChange={(value) => {
            if (!value) setDialogMode(null)
          }}
          initial={dialogMode === "edit" ? (editing ?? undefined) : undefined}
          nextUrutan={data.length}
          onSaved={(saved) => {
            upsert(saved)
            setDialogMode(null)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title={`Hapus jalur "${deleteTarget?.nama ?? ""}"?`}
        description="Jalur ini akan langsung hilang dari daftar, termasuk dari halaman publik kalau sedang tampil. Tindakan ini tidak bisa dibatalkan."
        onConfirm={confirmDelete}
        isLoading={deletingId === deleteTarget?.id}
      />
    </div>
  )
}