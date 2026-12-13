"use client"

import Link from "next/link"
import { PlusIcon, XIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/dashboard/shared/form-field"
import { usePenelitianForm } from "@/hooks/dashboard/riset/use-penelitian-form"
import type { RisetAdmin } from "@/types"

type TextListFieldProps = {
  value: string[]
  onChange: (next: string[]) => void
  placeholder: string
  maxItems?: number
}

function TextListField({ value, onChange, placeholder, maxItems = 20 }: TextListFieldProps) {
  function updateAt(index: number, text: string) {
    onChange(value.map((item, i) => (i === index ? text : item)))
  }
  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }
  function add() {
    if (value.length >= maxItems) return
    onChange([...value, ""])
  }

  return (
    <div className="space-y-2">
      {value.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            value={item}
            onChange={(e) => updateAt(index, e.target.value)}
            placeholder={`${placeholder} ${index + 1}`}
            maxLength={300}
            className="flex-1"
          />
          <Button type="button" variant="ghost" size="icon-xs" onClick={() => removeAt(index)}>
            <XIcon />
          </Button>
        </div>
      ))}
      {value.length < maxItems && (
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <PlusIcon className="size-3.5" /> Tambah
        </Button>
      )}
    </div>
  )
}

type ToggleRowProps = {
  id: string
  checked: boolean
  onCheckedChange: (value: boolean) => void
  title: string
  description: string
}

function ToggleRow({ id, checked, onCheckedChange, title, description }: ToggleRowProps) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/40"
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className="mt-0.5"
      />
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
    </label>
  )
}

export function PenelitianForm({ initial }: { initial?: RisetAdmin }) {
  const { values, setField, fieldErrors, isSubmitting, errorMessage, submit, isEditing } =
    usePenelitianForm(initial)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex flex-col gap-6"
    >
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Identitas Penelitian</h2>

        <FormField label="Judul" htmlFor="judul" required error={fieldErrors.judul?.[0]}>
          <Input
            id="judul"
            value={values.judul}
            onChange={(e) => setField("judul", e.target.value)}
            aria-invalid={Boolean(fieldErrors.judul)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Skema"
            htmlFor="skema"
            required
            hint='Mis. "Penelitian Dasar", "PNBP" -- bukan sumber dananya.'
            error={fieldErrors.skema?.[0]}
          >
            <Input
              id="skema"
              value={values.skema}
              onChange={(e) => setField("skema", e.target.value)}
              aria-invalid={Boolean(fieldErrors.skema)}
            />
          </FormField>

          <FormField label="Tahun" htmlFor="tahun" required error={fieldErrors.tahun?.[0]}>
            <Input
              id="tahun"
              type="number"
              min={2000}
              max={2100}
              value={values.tahun}
              onChange={(e) => setField("tahun", e.target.value)}
              aria-invalid={Boolean(fieldErrors.tahun)}
            />
          </FormField>

          <FormField label="Ketua" htmlFor="ketua" required error={fieldErrors.ketua?.[0]}>
            <Input
              id="ketua"
              value={values.ketua}
              onChange={(e) => setField("ketua", e.target.value)}
              aria-invalid={Boolean(fieldErrors.ketua)}
            />
          </FormField>

          <FormField label="Sumber Dana" htmlFor="sumberDana" required error={fieldErrors.sumberDana?.[0]}>
            <Input
              id="sumberDana"
              value={values.sumberDana}
              onChange={(e) => setField("sumberDana", e.target.value)}
              aria-invalid={Boolean(fieldErrors.sumberDana)}
            />
          </FormField>
        </div>

        <FormField label="Anggota" hint="Opsional, satu nama per baris." error={fieldErrors.anggota?.[0]}>
          <TextListField
            value={values.anggota}
            onChange={(v) => setField("anggota", v)}
            placeholder="Nama anggota"
          />
        </FormField>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Luaran</h2>
        <FormField
          label="Bukti Hasil"
          hint="Mis. judul jurnal + link/DOI. Opsional, boleh lebih dari satu."
          error={fieldErrors.luaran?.[0]}
        >
          <TextListField value={values.luaran} onChange={(v) => setField("luaran", v)} placeholder="Luaran" />
        </FormField>
      </section>

      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Visibilitas</h2>
        <ToggleRow
          id="tampilPublik"
          checked={values.tampilPublik}
          onCheckedChange={(v) => setField("tampilPublik", v)}
          title="Tampil di halaman publik"
          description="Nonaktif = masih berupa draft."
        />
      </section>

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Batal akan membuang semua perubahan yang belum disimpan.</p>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/dashboard/penelitian" className={buttonVariants({ variant: "outline" })}>
            Batal
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Tambah Penelitian"}
          </Button>
        </div>
      </div>
    </form>
  )
}