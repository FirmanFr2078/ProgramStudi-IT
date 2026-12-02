"use client"

import Link from "next/link"
import { cn } from "cn"
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  ImagePlus,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import { useAgendaForm } from "@/hooks/dashboard/agenda/use-agenda-form"
import { KATEGORI_AGENDA, KATEGORI_AGENDA_LABEL, STATUS_AGENDA, type AgendaAdmin } from "@/types"

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null
  return <p className="text-xs text-destructive">{messages[0]}</p>
}

function formatTanggalPreview(iso: string) {
  if (!iso) return "Tanggal belum diisi"
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function AgendaForm({ initial }: { initial?: AgendaAdmin }) {
  const {
    values,
    setField,
    isSlugAuto,
    setSlugAuto,
    coverPreview,
    setCoverFile,
    setParagraf,
    addParagraf,
    removeParagraf,
    moveParagraf,
    addJadwal,
    updateJadwal,
    removeJadwal,
    moveJadwal,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  } = useAgendaForm(initial)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await submit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      <div className="text-center">
        <h1 className="text-xl font-semibold">{isEditing ? "Edit Agenda" : "Tambah Agenda"}</h1>
        <p className="text-sm text-muted-foreground">
          {isEditing ? "Perbarui detail agenda." : "Buat agenda baru untuk seminar, workshop, lomba, dsb."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* ========== KOLOM KIRI: dokumen ========== */}
        <div className="space-y-4">
          <Card className="rounded-2xl">
            <CardContent className="space-y-4">
              {/* Banner */}
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-dashed bg-muted/30">
                {coverPreview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coverPreview} alt="Preview banner" className="h-full w-full object-cover" />
                    <label className="absolute bottom-3 right-3 cursor-pointer rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow backdrop-blur hover:bg-background">
                      Ganti gambar
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) setCoverFile(file)
                        }}
                      />
                    </label>
                  </>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-1.5 text-center">
                    <ImagePlus className="size-6 text-muted-foreground" />
                    <span className="text-sm font-medium">Tambahkan banner utama</span>
                    <span className="text-xs text-muted-foreground">JPG, PNG, atau WebP · Maksimal 2 MB</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) setCoverFile(file)
                      }}
                    />
                  </label>
                )}
              </div>
              <FieldError messages={fieldErrors.gambar} />

              {/* Judul */}
              <input
                value={values.judul}
                onChange={(e) => setField("judul", e.target.value)}
                placeholder="Tulis judul agenda..."
                required
                className="w-full border-0 bg-transparent text-2xl font-semibold outline-none placeholder:text-muted-foreground/50"
              />
              <FieldError messages={fieldErrors.judul} />

              {/* Preview meta (ikut field di sidebar) */}
              <div className="flex flex-wrap items-center gap-3 border-b pb-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  {formatTanggalPreview(values.tanggalMulai)}
                </span>
                <span className="flex items-center gap-1">
                  <User className="size-3.5" />
                  Penulis otomatis saat disimpan
                </span>
                <Badge variant="secondary">{KATEGORI_AGENDA_LABEL[values.kategori]}</Badge>
              </div>

              {/* Ringkasan */}
              <div className="space-y-1.5">
                <Label htmlFor="ringkasan">Ringkasan Agenda</Label>
                <Textarea
                  id="ringkasan"
                  value={values.ringkasan}
                  onChange={(e) => setField("ringkasan", e.target.value)}
                  rows={2}
                  placeholder="Tulis ringkasan singkat yang akan tampil di kartu agenda..."
                  required
                />
                <FieldError messages={fieldErrors.ringkasan} />
              </div>
            </CardContent>
          </Card>

          {/* Isi agenda (paragraf) */}
          <Card className="rounded-2xl">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Isi agenda</Label>
                <span className="text-xs text-muted-foreground">{values.konten.length} paragraf</span>
              </div>
              <FieldError messages={fieldErrors.konten} />

              {values.konten.map((paragraf, index) => (
                <div key={index} className="space-y-2 rounded-xl border p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground">Paragraf {index + 1}</p>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        disabled={index === 0}
                        onClick={() => moveParagraf(index, -1)}
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        disabled={index === values.konten.length - 1}
                        onClick={() => moveParagraf(index, 1)}
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>
                      {values.konten.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => removeParagraf(index)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <Textarea
                    value={paragraf}
                    onChange={(e) => setParagraf(index, e.target.value)}
                    rows={3}
                    placeholder="Tulis paragraf agenda..."
                  />
                </div>
              ))}

              <Button type="button" variant="outline" size="sm" onClick={addParagraf}>
                <Plus className="size-4" /> Tambah paragraf
              </Button>
            </CardContent>
          </Card>

          {/* Rundown / jadwal */}
          <Card className="rounded-2xl">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Rundown acara</Label>
                <span className="text-xs text-muted-foreground">{values.jadwal.length} sesi</span>
              </div>
              <FieldError messages={fieldErrors.jadwal} />

              {values.jadwal.map((row, index) => (
                <div key={row.localKey} className="space-y-3 rounded-xl border p-3">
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
                      <Label className="text-xs">Tanggal (kosong = ikut tgl mulai)</Label>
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
                        placeholder="Nama pembicara (opsional)"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-4">
                      <Label className="text-xs">Judul sesi</Label>
                      <Input
                        value={row.judul}
                        onChange={(e) => updateJadwal(row.localKey, { judul: e.target.value })}
                        placeholder="mis. Pembukaan, Keynote: ..."
                        required
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-4">
                      <Label className="text-xs">Deskripsi (opsional)</Label>
                      <Textarea
                        value={row.deskripsi ?? ""}
                        onChange={(e) => updateJadwal(row.localKey, { deskripsi: e.target.value || null })}
                        rows={2}
                        placeholder="Detail singkat sesi ini..."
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
        </div>

        {/* ========== KOLOM KANAN: panel info ========== */}
        <div className="h-fit space-y-4 lg:sticky lg:top-6">
          <Card className="rounded-2xl">
            <CardContent className="space-y-4">
              <p className="text-sm font-medium">Informasi agenda</p>

              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <Select value={values.kategori} onValueChange={(v) => setField("kategori", v as typeof values.kategori)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {KATEGORI_AGENDA.map((k) => (
                      <SelectItem key={k} value={k}>
                        {KATEGORI_AGENDA_LABEL[k]}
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
                    {STATUS_AGENDA.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError messages={fieldErrors.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="tanggalMulai">Tgl mulai</Label>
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
                  <Label htmlFor="tanggalSelesai">Tgl selesai</Label>
                  <Input
                    id="tanggalSelesai"
                    type="date"
                    value={values.tanggalSelesai ?? ""}
                    onChange={(e) => setField("tanggalSelesai", e.target.value || null)}
                  />
                  <FieldError messages={fieldErrors.tanggalSelesai} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lokasi">Lokasi</Label>
                <Input
                  id="lokasi"
                  value={values.lokasi}
                  onChange={(e) => setField("lokasi", e.target.value)}
                  placeholder="Aula Gedung A, Lt. 2 / Zoom Meeting"
                  required
                />
                <FieldError messages={fieldErrors.lokasi} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tautanDaftar">Tautan pendaftaran</Label>
                <Input
                  id="tautanDaftar"
                  type="url"
                  value={values.tautanDaftar ?? ""}
                  onChange={(e) => setField("tautanDaftar", e.target.value || null)}
                  placeholder="https://forms.gle/..."
                />
                <FieldError messages={fieldErrors.tautanDaftar} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="slug">Slug URL</Label>
                  <button
                    type="button"
                    onClick={() => setSlugAuto(!isSlugAuto)}
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                      isSlugAuto ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <RefreshCw className="size-3" />
                    {isSlugAuto ? "Otomatis" : "Manual"}
                  </button>
                </div>
                <Input
                  id="slug"
                  value={values.slug}
                  disabled={isSlugAuto}
                  onChange={(e) => setField("slug", e.target.value)}
                  placeholder="judul-agenda"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {isSlugAuto
                    ? "Mengikuti judul secara otomatis."
                    : "Diedit manual — tidak lagi mengikuti judul."}
                </p>
                <FieldError messages={fieldErrors.slug} />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardContent className="space-y-4">
              <p className="text-sm font-medium">Pengaturan tampilan</p>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="tampilPublik"
                  checked={values.tampilPublik}
                  onCheckedChange={(checked) => setField("tampilPublik", Boolean(checked))}
                />
                <Label htmlFor="tampilPublik" className="font-normal">
                  Tampilkan di landing
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="unggulan"
                  checked={values.unggulan}
                  onCheckedChange={(checked) => setField("unggulan", Boolean(checked))}
                />
                <Label htmlFor="unggulan" className="font-normal">
                  Tandai unggulan
                </Label>
              </div>

              <div className="space-y-1.5">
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

          <Card className="rounded-2xl">
            <CardContent className="space-y-3">
              <p className="text-sm font-medium">Publikasi</p>
              <p className="text-xs text-muted-foreground">
                Pastikan judul, ringkasan, lokasi, dan rundown sudah sesuai sebelum menyimpan.
              </p>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Simpan agenda"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                render={<Link href="/dashboard/agenda" />}
                nativeButton={false}
              >
                Batal
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}