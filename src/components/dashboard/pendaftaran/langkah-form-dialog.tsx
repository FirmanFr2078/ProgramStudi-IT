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
import { Textarea } from "@/components/ui/textarea"
import { useLangkahForm } from "@/hooks/dashboard/pendaftaran/use-langkah-form"
import type { LangkahAdmin } from "@/types"

type LangkahFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: LangkahAdmin
  nextUrutan: number
  onSaved: (data: LangkahAdmin) => void
}

export function LangkahFormDialog({ open, onOpenChange, initial, nextUrutan, onSaved }: LangkahFormDialogProps) {
  const form = useLangkahForm(initial, { nextUrutan, onSuccess: onSaved })
  const isEditing = Boolean(initial)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-100">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Tahapan" : "Tambah Tahapan"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Perbarui tahapan pendaftaran ini." : "Tahapan baru ditambahkan di urutan paling akhir."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField label="Judul" htmlFor="langkah-judul" required error={form.fieldErrors.judul?.[0]}>
            <Input
              id="langkah-judul"
              value={form.values.judul}
              onChange={(event) => form.setField("judul", event.target.value)}
              placeholder="mis. Seleksi Berkas"
            />
          </FormField>

          <FormField label="Deskripsi" htmlFor="langkah-deskripsi" required error={form.fieldErrors.deskripsi?.[0]}>
            <Textarea
              id="langkah-deskripsi"
              rows={3}
              value={form.values.deskripsi}
              onChange={(event) => form.setField("deskripsi", event.target.value)}
              placeholder="Jelaskan apa yang terjadi di tahap ini..."
            />
          </FormField>

          {form.errorMessage && <p className="text-sm text-destructive">{form.errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={form.isSubmitting}>
            Batal
          </Button>
          <Button type="button" onClick={() => form.submit()} disabled={form.isSubmitting}>
            {form.isSubmitting ? (
              "Menyimpan..."
            ) : isEditing ? (
              "Simpan perubahan"
            ) : (
              <>
                <PlusIcon /> Tambah tahapan
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}