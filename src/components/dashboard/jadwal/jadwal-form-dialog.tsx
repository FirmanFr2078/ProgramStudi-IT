"use client"

import { useState } from "react"
import { XIcon } from "lucide-react"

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
import { DosenCombobox, type DosenOption } from "@/components/dashboard/shared/dosen-combobox"
import { useJadwalForm } from "@/hooks/dashboard/jadwal/use-jadwal-form"
import { HARI, type Hari, type JadwalAdmin, type PeriodeAkademikAdmin } from "@/types"

import { MataKuliahCombobox, type MataKuliahOption } from "./mata-kuliah-combobox"

type JadwalFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Periode default pas mode TAMBAH -- tetap bisa diganti admin lewat field Periode di bawah. */
  defaultPeriodeId: string
  periodeOptions: PeriodeAkademikAdmin[]
  initial?: JadwalAdmin
  onSaved: (data: JadwalAdmin) => void
}

export function JadwalFormDialog({
  open,
  onOpenChange,
  defaultPeriodeId,
  periodeOptions,
  initial,
  onSaved,
}: JadwalFormDialogProps) {
  const form = useJadwalForm(defaultPeriodeId, initial, { onSuccess: onSaved })
  const isEditing = Boolean(initial)

  const [dosenValue, setDosenValue] = useState<DosenOption | null>(
    initial?.dosenId ? { id: initial.dosenId, nama: initial.dosenNama ?? "" } : null,
  )
  const [mataKuliahValue, setMataKuliahValue] = useState<MataKuliahOption | null>(
    initial?.mataKuliahId
      ? {
          id: initial.mataKuliahId,
          kode: initial.mataKuliahKode ?? "",
          nama: initial.mataKuliahNama,
          semester: 0,
          kurikulumNama: "",
        }
      : null,
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-140">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Jadwal" : "Tambah Jadwal"}</DialogTitle>
          <DialogDescription>
            Nama &amp; SKS mata kuliah, serta nama dosen, diambil otomatis dari data yang dipilih.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField label="Periode akademik" required error={form.fieldErrors.periodeId?.[0]}>
            <Select value={form.values.periodeId} onValueChange={(value) => value && form.setField("periodeId", value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periodeOptions.map((periode) => (
                  <SelectItem key={periode.id} value={periode.id}>
                    {periode.tahunAjaran} {periode.semester}
                    {periode.aktif ? " \u00b7 Aktif" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Mata kuliah" required error={form.fieldErrors.mataKuliahId?.[0]}>
            <MataKuliahCombobox
              value={mataKuliahValue}
              onValueChange={(value) => {
                setMataKuliahValue(value)
                form.setField("mataKuliahId", value?.id ?? "")
              }}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Hari" required error={form.fieldErrors.hari?.[0]}>
              <Select value={form.values.hari} onValueChange={(value) => value && form.setField("hari", value as Hari)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HARI.map((hari) => (
                    <SelectItem key={hari} value={hari}>
                      {hari}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Kelas" htmlFor="jadwal-kelas" required error={form.fieldErrors.kelas?.[0]}>
              <Input
                id="jadwal-kelas"
                value={form.values.kelas}
                onChange={(event) => form.setField("kelas", event.target.value)}
                placeholder="3A"
              />
            </FormField>

            <FormField label="Jam mulai" htmlFor="jadwal-jam-mulai" required error={form.fieldErrors.jamMulai?.[0]}>
              <Input
                id="jadwal-jam-mulai"
                type="time"
                value={form.values.jamMulai}
                onChange={(event) => form.setField("jamMulai", event.target.value)}
              />
            </FormField>

            <FormField label="Jam selesai" htmlFor="jadwal-jam-selesai" required error={form.fieldErrors.jamSelesai?.[0]}>
              <Input
                id="jadwal-jam-selesai"
                type="time"
                value={form.values.jamSelesai}
                onChange={(event) => form.setField("jamSelesai", event.target.value)}
              />
            </FormField>

            <FormField
              label="Ruang"
              htmlFor="jadwal-ruang"
              required
              error={form.fieldErrors.ruang?.[0]}
              className="col-span-2"
            >
              <Input
                id="jadwal-ruang"
                value={form.values.ruang}
                onChange={(event) => form.setField("ruang", event.target.value)}
                placeholder="A2-06"
              />
            </FormField>
          </div>

          <FormField
            label="Dosen pengampu"
            hint="Kosongkan kalau mata kuliah ini memang tanpa dosen (mis. Skripsi, KKN)."
            error={form.fieldErrors.dosenId?.[0]}
          >
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <DosenCombobox
                  value={dosenValue}
                  onValueChange={(value) => {
                    setDosenValue(value)
                    form.setField("dosenId", value?.id ?? null)
                  }}
                />
              </div>
              {dosenValue && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Kosongkan dosen"
                  onClick={() => {
                    setDosenValue(null)
                    form.setField("dosenId", null)
                  }}
                >
                  <XIcon />
                </Button>
              )}
            </div>
          </FormField>

          {form.errorMessage && <p className="text-sm text-destructive">{form.errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={form.isSubmitting}>
            Batal
          </Button>
          <Button type="button" onClick={() => form.submit()} disabled={form.isSubmitting}>
            {form.isSubmitting ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Tambah jadwal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}