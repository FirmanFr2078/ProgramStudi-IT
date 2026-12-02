"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { LangkahCard } from "@/components/dashboard/pendaftaran/langkah-card"
import { LangkahFormDialog } from "@/components/dashboard/pendaftaran/langkah-form-dialog"
import { useLangkahList } from "@/hooks/dashboard/pendaftaran/use-langkah-list"
import type { LangkahAdmin } from "@/types"

export function LangkahSection() {
  const { data, isLoading, errorMessage, deletingId, movingId, deleteLangkah, moveLangkah, upsert } =
    useLangkahList()

  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<LangkahAdmin | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<LangkahAdmin | null>(null)

  function openCreate() {
    setEditing(null)
    setDialogMode("create")
  }

  function openEdit(item: LangkahAdmin) {
    setEditing(item)
    setDialogMode("edit")
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteLangkah(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Tahapan Pendaftaran</h2>
          <p className="text-sm text-muted-foreground">Urutan proses yang ditampilkan ke calon mahasiswa.</p>
        </div>
        <Button type="button" onClick={openCreate}>
          <PlusIcon /> Tambah Tahapan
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
        <p className="rounded-2xl border py-16 text-center text-sm text-muted-foreground">Belum ada tahapan.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.map((item, index) => (
            <LangkahCard
              key={item.id}
              item={item}
              index={index}
              isFirst={index === 0}
              isLast={index === data.length - 1}
              isMoving={movingId === item.id}
              onEdit={() => openEdit(item)}
              onDelete={() => setDeleteTarget(item)}
              onMove={(direction) => moveLangkah(item, direction)}
            />
          ))}
        </div>
      )}

      {dialogMode && (
        <LangkahFormDialog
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
        title={`Hapus tahapan "${deleteTarget?.judul ?? ""}"?`}
        description="Tahapan ini akan langsung hilang dari daftar. Tindakan ini tidak bisa dibatalkan."
        onConfirm={confirmDelete}
        isLoading={deletingId === deleteTarget?.id}
      />
    </div>
  )
}