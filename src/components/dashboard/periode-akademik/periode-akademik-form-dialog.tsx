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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { usePeriodeAkademikForm } from "@/hooks/dashboard/periode-akademik/use-periode-akademik-form"
import { SEMESTER_PERIODE, type PeriodeAkademikAdmin, type SemesterPeriode } from "@/types"

type PeriodeAkademikFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Diisi = mode edit. Kosong = mode tambah. */
  initial?: PeriodeAkademikAdmin
  onSaved: (data: PeriodeAkademikAdmin) => void
}

export function PeriodeAkademikFormDialog({ open, onOpenChange, initial, onSaved }: PeriodeAkademikFormDialogProps) {
  const form = usePeriodeAkademikForm(initial, { onSuccess: onSaved })
  const isEditing = Boolean(initial)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-100">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Periode Akademik" : "Tambah Periode Akademik"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui tahun ajaran atau semester periode ini."
              : "Periode baru belum otomatis aktif -- jadikan aktif lewat tombol di baris tabel setelah dibuat."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField
            label="Tahun ajaran"
            htmlFor="periode-tahun-ajaran"
            required
            hint="Format TAHUN/TAHUN, contoh 2025/2026."
            error={form.fieldErrors.tahunAjaran?.[0]}
          >
            <Input
              id="periode-tahun-ajaran"
              placeholder="2025/2026"
              value={form.values.tahunAjaran}
              onChange={(event) => form.setField("tahunAjaran", event.target.value)}
            />
          </FormField>

          <FormField label="Semester" htmlFor="periode-semester" required error={form.fieldErrors.semester?.[0]}>
            <Select
              value={form.values.semester}
              onValueChange={(value) => value && form.setField("semester", value as SemesterPeriode)}
            >
              <SelectTrigger id="periode-semester" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SEMESTER_PERIODE.map((semester) => (
                  <SelectItem key={semester} value={semester}>
                    {semester}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                <PlusIcon /> Buat periode
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}