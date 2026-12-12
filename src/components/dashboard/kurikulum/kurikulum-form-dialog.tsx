"use client"

import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FormField } from "@/components/dashboard/shared/form-field"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useKurikulumForm } from "@/hooks/dashboard/kurikulum/use-kurikulum-form"
import type { KurikulumAdmin } from "@/types"

import { MataKuliahRow } from "./mata-kuliah-row"

const SEMESTER_LIST = [1, 2, 3, 4, 5, 6, 7, 8] as const

type KurikulumFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: KurikulumAdmin
  onSaved: (data: KurikulumAdmin) => void
}

export function KurikulumFormDialog({ open, onOpenChange, initial, onSaved }: KurikulumFormDialogProps) {
  const form = useKurikulumForm(initial, { onSuccess: onSaved })
  const isEditing = Boolean(initial)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-200">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Kurikulum" : "Tambah Kurikulum"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Mata kuliah yang sudah ada tetap nempel ke jadwal yang pernah memakainya -- cuma yang dihapus dari sini yang akan melepas FK jadwal terkait."
              : "Mata kuliah bisa ditambah sekarang atau menyusul belakangan lewat edit."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-[1fr_140px_140px]">
            <FormField label="Nama kurikulum" htmlFor="kurikulum-nama" required error={form.fieldErrors.nama?.[0]}>
              <Input
                id="kurikulum-nama"
                value={form.values.nama}
                onChange={(event) => form.setField("nama", event.target.value)}
                placeholder="mis. Kurikulum 2022"
              />
            </FormField>

            <FormField
              label="Angkatan mulai"
              htmlFor="kurikulum-angkatan-mulai"
              required
              error={form.fieldErrors.angkatanMulai?.[0]}
            >
              <Input
                id="kurikulum-angkatan-mulai"
                type="number"
                value={form.values.angkatanMulai}
                onChange={(event) => form.setField("angkatanMulai", Number(event.target.value))}
              />
            </FormField>

            <FormField
              label="Angkatan selesai"
              htmlFor="kurikulum-angkatan-selesai"
              hint="Kosongkan kalau masih dipakai angkatan baru."
              error={form.fieldErrors.angkatanSelesai?.[0]}
            >
              <Input
                id="kurikulum-angkatan-selesai"
                type="number"
                value={form.values.angkatanSelesai ?? ""}
                onChange={(event) =>
                  form.setField("angkatanSelesai", event.target.value ? Number(event.target.value) : null)
                }
              />
            </FormField>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Mata kuliah</p>

            <Tabs defaultValue="1">
              <TabsList className="w-full flex-wrap">
                {SEMESTER_LIST.map((semester) => {
                  const count = form.values.mataKuliah.filter((mk) => mk.semester === semester).length
                  return (
                    <TabsTrigger key={semester} value={String(semester)}>
                      Smt {semester} {count > 0 && `(${count})`}
                    </TabsTrigger>
                  )
                })}
              </TabsList>

              {SEMESTER_LIST.map((semester) => {
                const rows = form.values.mataKuliah.filter((mk) => mk.semester === semester)
                return (
                  <TabsContent key={semester} value={String(semester)} className="flex flex-col gap-2 pt-3">
                    {rows.length > 0 && (
                      <div className="grid grid-cols-[96px_1fr_64px_112px_32px] gap-2 text-[11px] font-medium text-muted-foreground uppercase">
                        <span>Kode</span>
                        <span>Nama</span>
                        <span>SKS</span>
                        <span>Jenis</span>
                        <span />
                      </div>
                    )}

                    {rows.map((row) => (
                      <MataKuliahRow
                        key={row.localKey}
                        row={row}
                        onChange={(patch) => form.updateMataKuliah(row.localKey, patch)}
                        onRemove={() => form.removeMataKuliah(row.localKey)}
                      />
                    ))}

                    {rows.length === 0 && (
                      <p className="rounded-lg border border-dashed py-6 text-center text-xs text-muted-foreground">
                        Belum ada mata kuliah di semester ini.
                      </p>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-fit"
                      onClick={() => form.addMataKuliah(semester)}
                    >
                      <PlusIcon /> Tambah mata kuliah
                    </Button>
                  </TabsContent>
                )
              })}
            </Tabs>

            {form.fieldErrors.mataKuliah && (
              <p className="text-xs text-destructive">{form.fieldErrors.mataKuliah.join(" ")}</p>
            )}
          </div>

          {form.errorMessage && <p className="text-sm text-destructive">{form.errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={form.isSubmitting}>
            Batal
          </Button>
          <Button type="button" onClick={() => form.submit()} disabled={form.isSubmitting}>
            {form.isSubmitting ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Buat kurikulum"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}