"use client";

import { useRef, type ChangeEvent } from "react";
import Link from "next/link";
import { ImageUpIcon, PlusIcon, XIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/dashboard/shared/form-field";
import { useMitraForm } from "@/hooks/dashboard/kerja-sama/use-mitra-form";
import { useKategoriMitra } from "@/hooks/dashboard/kerja-sama/use-referensi";
import { TINGKAT_KERJA_SAMA, type MitraAdmin } from "@/types";

type ToggleRowProps = {
  id: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  title: string;
  description: string;
};

function ToggleRow({
  id,
  checked,
  onCheckedChange,
  title,
  description,
}: ToggleRowProps) {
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
        <span className="block text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  );
}

type ParagraphListFieldProps = {
  value: string[];
  onChange: (next: string[]) => void;
  maxItems?: number;
};

/** Daftar paragraf (deskripsi mitra): tiap item = satu textarea, bisa ditambah/dihapus. */
function ParagraphListField({
  value,
  onChange,
  maxItems = 10,
}: ParagraphListFieldProps) {
  function updateAt(index: number, text: string) {
    onChange(value.map((item, i) => (i === index ? text : item)));
  }
  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }
  function add() {
    if (value.length >= maxItems) return;
    onChange([...value, ""]);
  }

  return (
    <div className="space-y-2">
      {value.map((paragraf, index) => (
        <div key={index} className="flex items-start gap-2">
          <Textarea
            value={paragraf}
            onChange={(e) => updateAt(index, e.target.value)}
            placeholder={`Paragraf ${index + 1}...`}
            rows={3}
            maxLength={2000}
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => removeAt(index)}
            className="mt-1"
          >
            <XIcon />
          </Button>
        </div>
      ))}
      {value.length < maxItems && (
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <PlusIcon className="size-3.5" /> Tambah paragraf
        </Button>
      )}
    </div>
  );
}

export function MitraForm({ initial }: { initial?: MitraAdmin }) {
  const {
    values,
    setField,
    slug,
    logoPreview,
    setLogoFile,
    removeLogo,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  } = useMitraForm(initial);
  const { data: kategoriList } = useKategoriMitra();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const error = setLogoFile(file);
    if (error) alert(error);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex flex-col gap-6"
    >
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Identitas Mitra</h2>

        <div className="flex items-start gap-4">
          <div className="flex size-20 shrink-0 flex-col items-center gap-2">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
              {logoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Logo mitra"
                  className="size-full object-cover"
                />
              ) : (
                <ImageUpIcon className="size-6 text-muted-foreground" />
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Pilih
              </Button>
              {logoPreview && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={removeLogo}
                >
                  Hapus
                </Button>
              )}
            </div>
          </div>

          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Nama Mitra"
              htmlFor="nama"
              required
              error={fieldErrors.nama?.[0]}
            >
              <Input
                id="nama"
                value={values.nama}
                onChange={(e) => setField("nama", e.target.value)}
                aria-invalid={Boolean(fieldErrors.nama)}
              />
            </FormField>
            <FormField
              label="Nama Singkat"
              htmlFor="namaSingkat"
              hint="Opsional, mis. singkatan/akronim."
              error={fieldErrors.namaSingkat?.[0]}
            >
              <Input
                id="namaSingkat"
                value={values.namaSingkat}
                onChange={(e) => setField("namaSingkat", e.target.value)}
              />
            </FormField>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Slug: <span className="font-mono">{slug || "-"}</span>
          {isEditing && " (dipertahankan agar tautan lama tidak putus)"}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Kategori"
            htmlFor="kategoriId"
            required
            error={fieldErrors.kategoriId?.[0]}
          >
            <Select
              value={values.kategoriId}
              onValueChange={(v) => setField("kategoriId", v ?? "")}
            >
              <SelectTrigger
                id="kategoriId"
                className="w-full"
                aria-invalid={Boolean(fieldErrors.kategoriId)}
              >
                <SelectValue
                  placeholder="Pilih kategori"
                  items={kategoriList.map((k) => ({
                    value: k.id,
                    label: k.aktif ? k.nama : `${k.nama} (nonaktif)`,
                  }))}
                />
              </SelectTrigger>
              <SelectContent>
                {kategoriList.map((kategori) => (
                  <SelectItem
                    key={kategori.id}
                    value={kategori.id}
                    disabled={
                      !kategori.aktif && kategori.id !== values.kategoriId
                    }
                  >
                    {kategori.nama}
                    {!kategori.aktif ? " (nonaktif)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Tingkat"
            htmlFor="tingkat"
            required
            error={fieldErrors.tingkat?.[0]}
          >
            <Select
              value={values.tingkat}
              onValueChange={(v) =>
                setField("tingkat", (v ?? "Nasional") as typeof values.tingkat)
              }
            >
              <SelectTrigger id="tingkat" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TINGKAT_KERJA_SAMA.map((tingkat) => (
                  <SelectItem key={tingkat} value={tingkat}>
                    {tingkat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Negara"
            htmlFor="negara"
            required
            error={fieldErrors.negara?.[0]}
          >
            <Input
              id="negara"
              value={values.negara}
              onChange={(e) => setField("negara", e.target.value)}
            />
          </FormField>

          <FormField
            label="Kota"
            htmlFor="kota"
            hint="Opsional."
            error={fieldErrors.kota?.[0]}
          >
            <Input
              id="kota"
              value={values.kota}
              onChange={(e) => setField("kota", e.target.value)}
            />
          </FormField>

          <FormField
            label="Website"
            htmlFor="website"
            hint="Opsional, harus https://"
            error={fieldErrors.website?.[0]}
            className="sm:col-span-2"
          >
            <Input
              id="website"
              value={values.website}
              onChange={(e) => setField("website", e.target.value)}
              placeholder="https://"
            />
          </FormField>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Deskripsi</h2>

        <FormField
          label="Ringkasan"
          htmlFor="ringkasan"
          required
          error={fieldErrors.ringkasan?.[0]}
          hint={`${values.ringkasan.length}/300`}
        >
          <Textarea
            id="ringkasan"
            value={values.ringkasan}
            onChange={(e) => setField("ringkasan", e.target.value)}
            rows={2}
            maxLength={300}
            aria-invalid={Boolean(fieldErrors.ringkasan)}
          />
        </FormField>

        <FormField
          label="Deskripsi Lengkap"
          error={fieldErrors.deskripsi?.[0]}
          hint="Tiap paragraf tampil terpisah di halaman publik."
        >
          <ParagraphListField
            value={values.deskripsi}
            onChange={(v) => setField("deskripsi", v)}
          />
        </FormField>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Kontak</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Nama Kontak"
            htmlFor="kontakNama"
            error={fieldErrors.kontakNama?.[0]}
          >
            <Input
              id="kontakNama"
              value={values.kontakNama}
              onChange={(e) => setField("kontakNama", e.target.value)}
            />
          </FormField>
          <FormField
            label="Jabatan"
            htmlFor="kontakJabatan"
            error={fieldErrors.kontakJabatan?.[0]}
          >
            <Input
              id="kontakJabatan"
              value={values.kontakJabatan}
              onChange={(e) => setField("kontakJabatan", e.target.value)}
            />
          </FormField>
          <FormField
            label="Email"
            htmlFor="kontakEmail"
            error={fieldErrors.kontakEmail?.[0]}
          >
            <Input
              id="kontakEmail"
              type="email"
              value={values.kontakEmail}
              onChange={(e) => setField("kontakEmail", e.target.value)}
            />
          </FormField>
          <FormField
            label="Telepon"
            htmlFor="kontakTelepon"
            error={fieldErrors.kontakTelepon?.[0]}
          >
            <Input
              id="kontakTelepon"
              value={values.kontakTelepon}
              onChange={(e) => setField("kontakTelepon", e.target.value)}
            />
          </FormField>
        </div>

        <ToggleRow
          id="kontakPublik"
          checked={values.kontakPublik}
          onCheckedChange={(v) => setField("kontakPublik", v)}
          title="Tampilkan kontak di halaman publik"
          description="Isi minimal satu data kontak di atas sebelum menyalakan ini."
        />
        {fieldErrors.kontakPublik && (
          <p className="text-xs text-destructive">
            {fieldErrors.kontakPublik[0]}
          </p>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Visibilitas</h2>

        <div className="grid gap-2 sm:grid-cols-2">
          <ToggleRow
            id="tampilPublik"
            checked={values.tampilPublik}
            onCheckedChange={(v) => setField("tampilPublik", v)}
            title="Tampil di halaman publik"
            description="Nonaktif = masih berupa draft."
          />
          <ToggleRow
            id="unggulan"
            checked={values.unggulan}
            onCheckedChange={(v) => setField("unggulan", v)}
            title="Jadikan mitra unggulan"
            description="Ditonjolkan di landing page."
          />
          <ToggleRow
            id="tampilDiMbkm"
            checked={values.tampilDiMbkm}
            onCheckedChange={(v) => setField("tampilDiMbkm", v)}
            title="Tampil di daftar mitra MBKM"
            description="Muncul di halaman program MBKM."
          />
        </div>

        <FormField
          label="Urutan Tampil"
          htmlFor="urutan"
          hint="Mengatur posisi mitra ini di halaman publik -- angka lebih kecil tampil lebih dulu. Bukan nomor otomatis, boleh diisi bebas (mis. 0 untuk semua kalau urutannya tidak masalah)."
          error={fieldErrors.urutan?.[0]}
          className="max-w-xs"
        >
          <Input
            id="urutan"
            type="number"
            min={0}
            max={9999}
            value={values.urutan}
            onChange={(e) => setField("urutan", e.target.value)}
          />
        </FormField>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Catatan Internal</h2>
        <FormField
          label="Catatan"
          htmlFor="catatanInternal"
          hint="Tidak tampil di halaman publik."
          error={fieldErrors.catatanInternal?.[0]}
        >
          <Textarea
            id="catatanInternal"
            value={values.catatanInternal}
            onChange={(e) => setField("catatanInternal", e.target.value)}
            rows={3}
          />
        </FormField>
      </section>

      <div className="flex items-center justify-end gap-2">
        <Link
          href="/dashboard/kerja-sama/mitra"
          className={buttonVariants({ variant: "outline" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Tambah Mitra"}
        </Button>
      </div>
    </form>
  );
}
