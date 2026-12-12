"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { useKurikulumList } from "@/hooks/dashboard/kurikulum/use-kurikulum-list"
import type { KurikulumAdmin } from "@/types"

import { KurikulumCard } from "./kurikulum-card"
import { KurikulumFormDialog } from "./kurikulum-form-dialog"

export function KurikulumSection() {
  const { data, isLoading, errorMessage, deletingId, deleteKurikulum, upsert } = useKurikulumList()

  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<KurikulumAdmin | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<KurikulumAdmin | null>(null)

  function openCreate() {
    setEditing(null)
    setDialogMode("create")
  }

  function openEdit(item: KurikulumAdmin) {
    setEditing(item)
    setDialogMode("edit")
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteKurikulum(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Kurikulum</h1>
          <p className="text-sm text-muted-foreground">
            Kelola versi kurikulum dan mata kuliahnya per angkatan.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <PlusIcon /> Tambah Kurikulum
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
        <p className="rounded-2xl border py-16 text-center text-sm text-muted-foreground">Belum ada kurikulum.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((item) => (
            <KurikulumCard key={item.id} item={item} onEdit={() => openEdit(item)} onDelete={() => setDeleteTarget(item)} />
          ))}
        </div>
      )}

      {dialogMode && (
        <KurikulumFormDialog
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
        title={`Hapus kurikulum "${deleteTarget?.nama ?? ""}"?`}
        description="Semua mata kuliah di dalamnya ikut terhapus, dan jadwal yang masih memakainya akan kehilangan tautan (tapi tetap tampil lewat data tersimpan)."
        onConfirm={confirmDelete}
        isLoading={deletingId === deleteTarget?.id}
      />
    </div>
  )
}