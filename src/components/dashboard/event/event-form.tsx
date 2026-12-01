"use client"

import Link from "next/link"
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useEventForm } from "@/hooks/dashboard/event/use-event-form"
import { KATEGORI_EVENT, STATUS_EVENT, type EventAdmin } from "@/types"

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null
  return <p className="text-xs text-destructive">{messages[0]}</p>
}

export function EventForm({ initial }: { initial?: EventAdmin }) {
  const {
    values,
    setField,
    resetSlugFromTitle,
    coverPreview,
    setCoverFile,
    setParagraf,
    addParagraf,
    removeParagraf,
    addJadwal,
    updateJadwal,
    removeJadwal,
    moveJadwal,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  } = useEventForm(initial)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await submit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      {/* ---------- Informasi utama ---------- */}
      <Card>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="judul">Judul</Label>
              <Input
                id="judul"
                value={values.judul}
                onChange={(e) => setField("judul", e.target.value)}
                required
              />
              <FieldError messages={fieldErrors.judul} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="slug">Slug (URL)</Label>
                {isEditing && (
                  <button
                    type="button"
                    onClick={resetSlugFromTitle}
                    className="text-xs text-muted-foreground underline"
                  >
                    reset dari judul
                  </button>
                )}
              </div>
              <Input id="slug" value={values.slug} onChange={(e) => setField("slug", e.target.value)} required />
              <FieldError messages={fieldErrors.slug} />
            </div>

            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Select value={values.kategori} onValueChange={(v) => setField("kategori", v as typeof values.kategori)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {KATEGORI_EVENT.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError messages={fieldErrors.kategori} />
            </div>

            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={values.status} onValueChange={(v) => setField("status", v as typeof values.status)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_EVENT.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError messages={fieldErrors.status} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tanggalMulai">Tanggal mulai</Label>
              <Input
                id="tanggalMulai"
                type="date"
                value={values.tanggalMulai}
                onChange={(e) => setField("tanggalMulai", e.target.value)}
                required
              />
              <FieldError messages={fieldErrors.tanggalMulai} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tanggalSelesai">Tanggal selesai (opsional)</Label>
              <Input
                id="tanggalSelesai"
                type="date"
                value={values.tanggalSelesai ?? ""}
                onChange={(e) => setField("tanggalSelesai", e.target.value || null)}
              />
              <FieldError messages={fieldErrors.tanggalSelesai} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="lokasi">Lokasi</Label>
              <Input
                id="lokasi"
                value={values.lokasi}
                onChange={(e) => setField("lokasi", e.target.value)}
                required
              />
              <FieldError messages={fieldErrors.lokasi} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="tautanDaftar">Tautan pendaftaran (opsional)</Label>
              <Input
                id="tautanDaftar"
                type="url"
                value={values.tautanDaftar ?? ""}
                onChange={(e) => setField("tautanDaftar", e.target.value || null)}
                placeholder="https://..."
              />
              <FieldError messages={fieldErrors.tautanDaftar} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ringkasan">Ringkasan</Label>
              <Textarea
                id="ringkasan"
                value={values.ringkasan}
                onChange={(e) => setField("ringkasan", e.target.value)}
                rows={2}
                required
              />
              <FieldError messages={fieldErrors.ringkasan} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ---------- Banner ---------- */}
      <Card>
        <CardContent className="space-y-3">
          <Label>Banner</Label>
          {coverPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverPreview} alt="Preview banner" className="h-40 w-full rounded-lg object-cover" />
          )}
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) setCoverFile(file)
            }}
          />
          <FieldError messages={fieldErrors.gambar} />
        </CardContent>
      </Card>

      {/* ---------- Konten (paragraf) ---------- */}
      <Card>
        <CardContent className="space-y-3">
          <Label>Konten</Label>
          {values.konten.map((paragraf, index) => (
            <div key={index} className="flex gap-2">
              <Textarea
                value={paragraf}
                onChange={(e) => setParagraf(index, e.target.value)}
                rows={3}
                placeholder={`Paragraf ${index + 1}`}
                className="flex-1"
              />
              {values.konten.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => removeParagraf(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          ))}
          <FieldError messages={fieldErrors.konten} />
          <Button type="button" variant="outline" size="sm" onClick={addParagraf}>
            <Plus className="size-4" /> Tambah paragraf
          </Button>
        </CardContent>
      </Card>

      {/* ---------- Jadwal (rundown) ---------- */}
      <Card>
        <CardContent className="space-y-3">
          <Label>Rundown acara</Label>
          <FieldError messages={fieldErrors.jadwal} />

          {values.jadwal.map((row, index) => (
            <div key={row.localKey} className="space-y-3 rounded-lg border p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">Sesi {index + 1}</p>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={index === 0}
                    onClick={() => moveJadwal(row.localKey, -1)}
                  >
                    <ArrowUp className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={index === values.jadwal.length - 1}
                    onClick={() => moveJadwal(row.localKey, 1)}
                  >
                    <ArrowDown className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => removeJadwal(row.localKey)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Tanggal (kosongkan = ikut tgl mulai)</Label>
                  <Input
                    type="date"
                    value={row.tanggal ?? ""}
                    onChange={(e) => updateJadwal(row.localKey, { tanggal: e.target.value || null })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Jam mulai</Label>
                  <Input
                    type="time"
                    value={row.jamMulai}
                    onChange={(e) => updateJadwal(row.localKey, { jamMulai: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Jam selesai</Label>
                  <Input
                    type="time"
                    value={row.jamSelesai ?? ""}
                    onChange={(e) => updateJadwal(row.localKey, { jamSelesai: e.target.value || null })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Pembicara</Label>
                  <Input
                    value={row.pembicara ?? ""}
                    onChange={(e) => updateJadwal(row.localKey, { pembicara: e.target.value || null })}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-4">
                  <Label className="text-xs">Judul sesi</Label>
                  <Input
                    value={row.judul}
                    onChange={(e) => updateJadwal(row.localKey, { judul: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-4">
                  <Label className="text-xs">Deskripsi (opsional)</Label>
                  <Textarea
                    value={row.deskripsi ?? ""}
                    onChange={(e) => updateJadwal(row.localKey, { deskripsi: e.target.value || null })}
                    rows={2}
                  />
                </div>
              </div>
            </div>
          ))}

          <Button type="button" variant="outline" size="sm" onClick={addJadwal}>
            <Plus className="size-4" /> Tambah sesi
          </Button>
        </CardContent>
      </Card>

      {/* ---------- Pengaturan ---------- */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="tampilPublik"
              checked={values.tampilPublik}
              onCheckedChange={(checked) => setField("tampilPublik", Boolean(checked))}
            />
            <Label htmlFor="tampilPublik" className="font-normal">
              Tampilkan di landing (publik)
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="unggulan"
              checked={values.unggulan}
              onCheckedChange={(checked) => setField("unggulan", Boolean(checked))}
            />
            <Label htmlFor="unggulan" className="font-normal">
              Tandai sebagai unggulan (tampil menonjol di hero landing)
            </Label>
          </div>

          <div className="max-w-40 space-y-1.5">
            <Label htmlFor="urutan">Urutan tampil</Label>
            <Input
              id="urutan"
              type="number"
              min={0}
              value={values.urutan}
              onChange={(e) => setField("urutan", Number(e.target.value) || 0)}
            />
            <FieldError messages={fieldErrors.urutan} />
          </div>
        </CardContent>
      </Card>

      {/* ---------- Aksi ---------- */}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" asChild>
          <Link href="/dashboard/event">Batal</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Buat event"}
        </Button>
      </div>
    </form>
  )
}