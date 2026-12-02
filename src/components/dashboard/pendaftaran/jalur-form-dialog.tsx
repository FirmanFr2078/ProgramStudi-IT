"use client"

import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/dashboard/shared/tag-input"
import { Textarea } from "@/components/ui/textarea"
import { useJalurForm } from "@/hooks/dashboard/pendaftaran/use-jalur-form"
import type { JalurAdmin } from "@/types"

type JalurFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: JalurAdmin
  nextUrutan: number
  onSaved: (data: JalurAdmin) => void
}

export function JalurFormDialog({ open, onOpenChange, initial, nextUrutan, onSaved }: JalurFormDialogProps) {
  const form = useJalurForm(initial, { nextUrutan, onSuccess: onSaved })
  const isEditing = Boolean(initial)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-120">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Jalur Pendaftaran" : "Tambah Jalur Pendaftaran"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui informasi jalur pendaftaran ini."
              : 'Jalur baru disimpan sebagai draft -- nyalakan "Tampil di publik" kalau sudah siap.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField label="Nama jalur" htmlFor="jalur-nama" required error={form.fieldErrors.nama?.[0]}>
            <Input
              id="jalur-nama"
              value={form.values.nama}
              onChange={(event) => form.setField("nama", event.target.value)}
              placeholder="mis. Jalur Prestasi"
            />
          </FormField>

          <FormField label="Deskripsi" htmlFor="jalur-deskripsi" required error={form.fieldErrors.deskripsi?.[0]}>
            <Textarea
              id="jalur-deskripsi"
              rows={3}
              value={form.values.deskripsi}
              onChange={(event) => form.setField("deskripsi", event.target.value)}
              placeholder="Jelaskan jalur ini secara singkat..."
            />
          </FormField>

          <FormField
            label="Syarat"
            htmlFor="jalur-syarat"
            hint="Tekan Enter atau koma tiap selesai satu syarat."
            error={form.fieldErrors.syarat?.[0]}
          >
            <TagInput
              id="jalur-syarat"
              value={form.values.syarat}
              onChange={(next) => form.setField("syarat", next)}
              placeholder="mis. Nilai rapor minimal 80"
              maxItems={20}
              maxLength={200}
              invalid={Boolean(form.fieldErrors.syarat)}
            />
          </FormField>

          <FormField
            label="Tautan pendaftaran"
            htmlFor="jalur-tautan"
            hint="Link Google Form, WhatsApp, atau portal PMB -- boleh dikosongkan dulu."
            error={form.fieldErrors.tautanDaftar?.[0]}
          >
            <Input
              id="jalur-tautan"
              type="url"
              value={form.values.tautanDaftar}
              onChange={(event) => form.setField("tautanDaftar", event.target.value)}
              placeholder="https://..."
            />
          </FormField>

          <div className="flex items-center gap-2">
            <Checkbox
              id="jalur-publik"
              checked={form.values.tampilPublik}
              onCheckedChange={(checked) => form.setField("tampilPublik", checked === true)}
            />
            <Label htmlFor="jalur-publik" className="text-sm font-normal">
              Tampil di publik
            </Label>
          </div>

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
                <PlusIcon /> Tambah jalur
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}