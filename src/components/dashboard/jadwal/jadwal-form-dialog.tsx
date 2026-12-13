"use client"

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
import { DosenCombobox } from "@/components/dashboard/shared/dosen-combobox"
import { useJadwalForm } from "@/hooks/dashboard/jadwal/use-jadwal-form"
import { HARI, type Hari, type JadwalAdmin, type PeriodeAkademikAdmin } from "@/types"

import { MataKuliahCombobox } from "./mata-kuliah-combobox"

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

  const periodeItems = periodeOptions.map((periode) => ({
    value: periode.id,
    label: `${periode.tahunAjaran} ${periode.semester}${periode.aktif ? " \u00b7 Aktif" : ""}`,
  }))

  const mataKuliahFallback =
    initial && initial.mataKuliahId ? `${initial.mataKuliahKode ?? ""} ${initial.mataKuliahNama}`.trim() : null
  const dosenFallback = initial?.dosenId ? initial.dosenNama : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-140">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Jadwal" : "Tambah Jadwal"}</DialogTitle>
          <DialogDescription>
            Nama &amp; SKS mata kuliah, serta nama dosen (kalau dipilih dari daftar), diambil otomatis dari data yang dipilih.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField label="Periode akademik" required error={form.fieldErrors.periodeId?.[0]}>
            <Select value={form.values.periodeId} onValueChange={(value) => value && form.setField("periodeId", value)}>
              <SelectTrigger className="w-full">
                <SelectValue items={periodeItems} />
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
              value={form.values.mataKuliahId}
              onValueChange={(id) => form.setField("mataKuliahId", id)}
              fallbackLabel={mataKuliahFallback}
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
            hint="Kosongkan keduanya kalau mata kuliah ini memang tanpa dosen (mis. Skripsi, KKN)."
            error={form.fieldErrors.dosenId?.[0] ?? form.fieldErrors.dosenNamaManual?.[0]}
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <DosenCombobox
                    value={form.values.dosenId ?? ""}
                    onValueChange={(id) => {
                      form.setField("dosenId", id || null)
                      if (id) form.setField("dosenNamaManual", null)
                    }}
                    fallbackLabel={dosenFallback}
                    disabled={Boolean(form.values.dosenNamaManual)}
                  />
                </div>
                {form.values.dosenId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Kosongkan dosen"
                    onClick={() => form.setField("dosenId", null)}
                  >
                    <XIcon />
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> atau ketik manual <span className="h-px flex-1 bg-border" />
              </div>

              <Input
                placeholder="mis. Cita Puspita Inayati, S.Kom. (dosen fakultas/prodi lain)"
                value={form.values.dosenNamaManual ?? ""}
                onChange={(event) => {
                  const text = event.target.value
                  form.setField("dosenNamaManual", text || null)
                  if (text) form.setField("dosenId", null)
                }}
                disabled={Boolean(form.values.dosenId)}
              />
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