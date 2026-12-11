"use client"

import Link from "next/link"
import { useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react"
import { SaveIcon, Trash2Icon, UploadIcon, XIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTendikForm } from "@/hooks/dashboard/sdm/use-tendik-form"
import { getInitials } from "@/lib/initials"
import { UNIT_KERJA_OPTIONS, type TendikAdmin, type UnitKerja } from "@/types"

function formatTanggal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  })
}

function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor?: string
  required?: boolean
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

function TugasInput({
  value,
  onChange,
  invalid,
}: {
  value: string[]
  onChange: (next: string[]) => void
  invalid?: boolean
}) {
  const [draft, setDraft] = useState("")
  const maxItems = 15

  function addTugas(parts: string[]) {
    const next = [...value]
    for (const part of parts) {
      const text = part.trim().replace(/\s+/g, " ").slice(0, 150)
      if (!text || next.length >= maxItems) continue
      if (next.some((item) => item.toLowerCase() === text.toLowerCase())) continue
      next.push(text)
    }
    if (next.length !== value.length) onChange(next)
  }

  function handleChange(text: string) {
    if (text.includes(",")) {
      const parts = text.split(",")
      const rest = parts.pop() ?? ""
      addTugas(parts)
      setDraft(rest)
      return
    }
    setDraft(text)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      addTugas([draft])
      setDraft("")
      return
    }
    if (event.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  function handleBlur() {
    if (draft.trim()) {
      addTugas([draft])
      setDraft("")
    }
  }

  const isFull = value.length >= maxItems

  return (
    <div className="space-y-2">
      <Input
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={isFull ? `Maksimal ${maxItems} item tercapai` : "mis. Mengelola surat masuk dan keluar"}
        disabled={isFull}
        aria-invalid={invalid}
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((item, index) => (
            <li
              key={item.toLowerCase()}
              className="inline-flex max-w-full items-center gap-1 rounded-full bg-secondary py-1 pr-1.5 pl-2.5 text-xs text-secondary-foreground"
            >
              <span className="truncate">{item}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                aria-label={`Hapus ${item}`}
                className="flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
              >
                <XIcon className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] text-muted-foreground">
        Tekan Enter atau koma untuk menambah · {value.length}/{maxItems}
      </p>
    </div>
  )
}

const sectionClass = "rounded-xl border bg-card p-4 sm:p-6"

export function TendikForm({ initial }: { initial?: TendikAdmin }) {
  const {
    values,
    setField,
    slug,
    fotoPreview,
    setFotoFile,
    removeFoto,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  } = useTendikForm(initial)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fotoError, setFotoError] = useState<string | null>(null)

  const error = (key: string) => fieldErrors[key]?.[0]

  function handleFotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    setFotoError(setFotoFile(file))
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
      className="mx-auto w-full max-w-7xl space-y-6"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFotoChange}
      />

      {(errorMessage || fotoError) && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {errorMessage ?? fotoError}
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="mx-auto w-full max-w-4xl space-y-5">
          {/* ===== IDENTITAS ===== */}
          <section className={sectionClass}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Identitas</h2>
              <Badge variant="secondary">{isEditing ? "Mode edit" : "Data baru"}</Badge>
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar className="size-24 shrink-0">
                {fotoPreview && (
                  <AvatarImage src={fotoPreview} alt="Foto tendik" className="object-top" />
                )}
                <AvatarFallback className="text-xl font-bold">
                  {getInitials(values.nama) || "?"}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <UploadIcon /> {fotoPreview ? "Ganti foto" : "Unggah foto"}
                  </Button>
                  {fotoPreview && (
                    <Button type="button" variant="ghost" size="sm" onClick={removeFoto}>
                      <Trash2Icon className="text-destructive" /> Hapus foto
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  JPG, PNG, atau WebP · Maksimal 2 MB · Foto diunggah saat kamu menyimpan.
                </p>
                {error("foto") && <p className="text-xs text-destructive">{error("foto")}</p>}
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Field label="Nama lengkap" htmlFor="nama" required error={error("nama")}>
                  <Input
                    id="nama"
                    value={values.nama}
                    onChange={(event) => setField("nama", event.target.value)}
                    placeholder="Andi Pratama, A.Md."
                    aria-invalid={Boolean(error("nama"))}
                  />
                </Field>
                {error("slug") ? (
                  <p className="text-xs text-destructive">{error("slug")}</p>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    URL publik: <span className="font-mono">/tendik/{slug || "..."}</span>{" "}
                    — mengikuti nama secara otomatis.
                  </p>
                )}
              </div>

              <Field label="Jabatan" htmlFor="jabatan" required error={error("jabatan")}>
                <Input
                  id="jabatan"
                  value={values.jabatan}
                  onChange={(event) => setField("jabatan", event.target.value)}
                  placeholder="Staf Administrasi Akademik"
                  aria-invalid={Boolean(error("jabatan"))}
                />
              </Field>

              <Field label="Unit kerja" htmlFor="unitKerja" required error={error("unitKerja")}>
                <Select
                  value={values.unitKerja}
                  onValueChange={(value) => {
                    if (value) setField("unitKerja", value as UnitKerja)
                  }}
                >
                  <SelectTrigger id="unitKerja" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNIT_KERJA_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Email" htmlFor="email" required error={error("email")}>
                <Input
                  id="email"
                  type="email"
                  value={values.email}
                  onChange={(event) => setField("email", event.target.value)}
                  placeholder="nama.tendik@gmail.com"
                  aria-invalid={Boolean(error("email"))}
                />
              </Field>

              <Field label="Telepon" htmlFor="telepon" hint="Nomor kantor atau ekstensi." error={error("telepon")}>
                <Input
                  id="telepon"
                  value={values.telepon}
                  onChange={(event) => setField("telepon", event.target.value)}
                  placeholder="0342-123456"
                  aria-invalid={Boolean(error("telepon"))}
                />
              </Field>
            </div>
          </section>

          {/* ===== LAYANAN ===== */}
          <section className={sectionClass}>
            <h2 className="mb-5 text-sm font-semibold">Layanan</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Lokasi" htmlFor="lokasi" required error={error("lokasi")}>
                <Input
                  id="lokasi"
                  value={values.lokasi}
                  onChange={(event) => setField("lokasi", event.target.value)}
                  placeholder="Ruang Tata Usaha, Gedung A lt.1"
                  aria-invalid={Boolean(error("lokasi"))}
                />
              </Field>

              <Field label="Jam layanan" htmlFor="jamLayanan" required error={error("jamLayanan")}>
                <Input
                  id="jamLayanan"
                  value={values.jamLayanan}
                  onChange={(event) => setField("jamLayanan", event.target.value)}
                  placeholder="Senin sampai Jumat, 08.00–16.00"
                  aria-invalid={Boolean(error("jamLayanan"))}
                />
              </Field>

              <Field label="Pendidikan terakhir" htmlFor="pendidikan" required error={error("pendidikan")}>
                <Input
                  id="pendidikan"
                  value={values.pendidikan}
                  onChange={(event) => setField("pendidikan", event.target.value)}
                  placeholder="D3 Administrasi Perkantoran"
                  aria-invalid={Boolean(error("pendidikan"))}
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Tugas pokok" htmlFor="tugas" required error={error("tugas")}>
                <TugasInput
                  value={values.tugas}
                  onChange={(next) => setField("tugas", next)}
                  invalid={Boolean(error("tugas"))}
                />
              </Field>
            </div>
          </section>
        </div>

        {/* ===== SIDEBAR AKSI ===== */}
        <aside className="space-y-4 xl:sticky xl:top-6">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 text-sm font-semibold">Simpan</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Pastikan nama, jabatan, dan unit kerja sudah benar sebelum menyimpan.
            </p>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <SaveIcon />
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Simpan tendik"}
            </Button>
            <Link
              href="/dashboard/tendik"
              className={`${buttonVariants({ variant: "outline" })} mt-2 w-full`}
            >
              Batal
            </Link>
          </section>

          {initial && (
            <section className="rounded-xl border bg-card p-4 text-xs text-muted-foreground">
              <h2 className="mb-2 text-sm font-semibold text-foreground">Riwayat data</h2>
              <p>
                Dibuat {formatTanggal(initial.createdAt)}
                {initial.createdBy ? ` oleh ${initial.createdBy.nama}` : ""}
              </p>
              <p className="mt-1">
                Diubah {formatTanggal(initial.updatedAt)}
                {initial.updatedBy ? ` oleh ${initial.updatedBy.nama}` : ""}
              </p>
            </section>
          )}
        </aside>
      </div>
    </form>
  )
}