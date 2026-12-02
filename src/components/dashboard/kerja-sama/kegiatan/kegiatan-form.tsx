"use client";

import { useState } from "react";
import Link from "next/link";
import { PlusIcon, XIcon } from "lucide-react";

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
import { useKegiatanForm } from "@/hooks/dashboard/kerja-sama/use-kegiatan-form";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";
import { useNaskahOpsi } from "@/hooks/dashboard/kerja-sama/use-naskah-opsi";
import { useBentuk } from "@/hooks/dashboard/kerja-sama/use-referensi";
import {
  BIDANG_KERJA_SAMA,
  JENIS_NASKAH_LABEL,
  STATUS_KEGIATAN,
  type KegiatanAdmin,
} from "@/types";

type ManfaatListFieldProps = {
  value: string[];
  onChange: (next: string[]) => void;
};

/** Daftar poin manfaat kegiatan: tiap item satu baris singkat, bisa ditambah/dihapus. */
function ManfaatListField({ value, onChange }: ManfaatListFieldProps) {
  function updateAt(index: number, text: string) {
    onChange(value.map((item, i) => (i === index ? text : item)));
  }
  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }
  function add() {
    if (value.length >= 10) return;
    onChange([...value, ""]);
  }

  return (
    <div className="space-y-2">
      {value.map((manfaat, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            value={manfaat}
            onChange={(e) => updateAt(index, e.target.value)}
            placeholder={`Poin manfaat ${index + 1}...`}
            maxLength={300}
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => removeAt(index)}
          >
            <XIcon />
          </Button>
        </div>
      ))}
      {value.length < 10 && (
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <PlusIcon className="size-3.5" /> Tambah poin
        </Button>
      )}
    </div>
  );
}

type KegiatanFormProps = {
  initial?: KegiatanAdmin;
  mitraIdAwal?: string;
  kerjaSamaIdAwal?: string;
};

export function KegiatanForm({
  initial,
  mitraIdAwal,
  kerjaSamaIdAwal,
}: KegiatanFormProps) {
  const {
    values,
    setField,
    pilihBentuk,
    setBidang,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  } = useKegiatanForm({ initial, kerjaSamaId: kerjaSamaIdAwal });

  // Mitra dipilih dulu untuk menyaring opsi naskah -- tidak langsung dikirim ke server.
  const [mitraId, setMitraId] = useState(initial?.mitraId ?? mitraIdAwal ?? "");
  const { data: mitraList } = useMitraList();
  const { data: naskahOpsi } = useNaskahOpsi(mitraId);
  const { data: bentukList } = useBentuk();

  const bentukSesuaiBidang = bentukList.filter(
    (item) =>
      item.bidang === values.bidang &&
      (item.aktif || item.id === values.bentukId),
  );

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
        <h2 className="font-heading text-sm font-semibold">Naskah Terkait</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Mitra" htmlFor="mitraPicker">
            {isEditing ? (
              <Input value={initial?.mitraNama ?? ""} disabled />
            ) : (
              <Select
                value={mitraId}
                onValueChange={(v) => {
                  if (!v) return;
                  setMitraId(v);
                  setField("kerjaSamaId", "");
                }}
              >
                <SelectTrigger id="mitraPicker" className="w-full">
                  <SelectValue
                    placeholder="Pilih mitra"
                    items={mitraList.map((m) => ({
                      value: m.id,
                      label: m.nama,
                    }))}
                  />
                </SelectTrigger>
                <SelectContent>
                  {mitraList.map((mitra) => (
                    <SelectItem key={mitra.id} value={mitra.id}>
                      {mitra.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>

          <FormField
            label="Naskah"
            htmlFor="kerjaSamaId"
            required
            error={fieldErrors.kerjaSamaId?.[0]}
          >
            <Select
              value={values.kerjaSamaId}
              onValueChange={(v) => v && setField("kerjaSamaId", v)}
            >
              <SelectTrigger
                id="kerjaSamaId"
                className="w-full"
                disabled={!mitraId}
              >
                <SelectValue
                  placeholder={mitraId ? "Pilih naskah" : "Pilih mitra dulu"}
                  items={naskahOpsi.map((opsi) => ({
                    value: opsi.id,
                    label: `${JENIS_NASKAH_LABEL[opsi.jenis]} — ${opsi.judul}`,
                  }))}
                />
              </SelectTrigger>
              <SelectContent>
                {naskahOpsi.map((opsi) => (
                  <SelectItem key={opsi.id} value={opsi.id}>
                    {JENIS_NASKAH_LABEL[opsi.jenis]} — {opsi.judul}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">
          Identitas Kegiatan
        </h2>

        <FormField
          label="Judul"
          htmlFor="judul"
          required
          error={fieldErrors.judul?.[0]}
        >
          <Input
            id="judul"
            value={values.judul}
            onChange={(e) => setField("judul", e.target.value)}
          />
        </FormField>

        <FormField
          label="Uraian"
          htmlFor="uraian"
          error={fieldErrors.uraian?.[0]}
        >
          <Textarea
            id="uraian"
            rows={4}
            value={values.uraian}
            onChange={(e) => setField("uraian", e.target.value)}
          />
        </FormField>

        <FormField
          label="Manfaat"
          error={fieldErrors.manfaat?.[0]}
          hint="Poin-poin manfaat, tampil sebagai daftar di publik."
        >
          <ManfaatListField
            value={values.manfaat}
            onChange={(v) => setField("manfaat", v)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Bidang"
            htmlFor="bidang"
            required
            error={fieldErrors.bidang?.[0]}
          >
            <Select
              value={values.bidang}
              onValueChange={(v) => v && setBidang(v as typeof values.bidang)}
            >
              <SelectTrigger id="bidang" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BIDANG_KERJA_SAMA.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Bentuk Kegiatan"
            htmlFor="bentukId"
            hint="Opsional. Menentukan bidang otomatis."
            error={fieldErrors.bentukId?.[0]}
          >
            <Select
              value={values.bentukId || "kosong"}
              onValueChange={(v) => {
                if (v === "kosong" || !v) return pilihBentuk(null);
                const bentuk = bentukList.find((item) => item.id === v);
                if (bentuk) pilihBentuk(bentuk);
              }}
            >
              <SelectTrigger id="bentukId" className="w-full">
                <SelectValue
                  placeholder="Tidak ada"
                  items={[
                    { value: "kosong", label: "Tidak ada" },
                    ...bentukSesuaiBidang.map((item) => ({
                      value: item.id,
                      label: item.aktif ? item.nama : `${item.nama} (nonaktif)`,
                    })),
                  ]}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kosong">Tidak ada</SelectItem>
                {bentukSesuaiBidang.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.nama}
                    {!item.aktif ? " (nonaktif)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">
          Jadwal &amp; Peserta
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Tanggal Mulai"
            htmlFor="tanggalMulai"
            required
            error={fieldErrors.tanggalMulai?.[0]}
          >
            <Input
              id="tanggalMulai"
              type="date"
              value={values.tanggalMulai}
              onChange={(e) => setField("tanggalMulai", e.target.value)}
            />
          </FormField>
          <FormField
            label="Tanggal Selesai"
            htmlFor="tanggalSelesai"
            hint="Opsional."
            error={fieldErrors.tanggalSelesai?.[0]}
          >
            <Input
              id="tanggalSelesai"
              type="date"
              value={values.tanggalSelesai}
              onChange={(e) => setField("tanggalSelesai", e.target.value)}
            />
          </FormField>
          <FormField
            label="Jumlah Peserta"
            htmlFor="jumlahPeserta"
            hint="Opsional."
            error={fieldErrors.jumlahPeserta?.[0]}
          >
            <Input
              id="jumlahPeserta"
              type="number"
              min={0}
              value={values.jumlahPeserta}
              onChange={(e) => setField("jumlahPeserta", e.target.value)}
            />
          </FormField>
          <FormField
            label="Status"
            htmlFor="status"
            required
            error={fieldErrors.status?.[0]}
          >
            <Select
              value={values.status}
              onValueChange={(v) =>
                v && setField("status", v as typeof values.status)
              }
            >
              <SelectTrigger id="status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_KEGIATAN.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/40">
          <Checkbox
            checked={values.tampilPublik}
            onCheckedChange={(v) => setField("tampilPublik", v === true)}
            className="mt-0.5"
          />
          <span>
            <span className="block text-sm font-medium">
              Tampil di halaman publik
            </span>
            <span className="block text-xs text-muted-foreground">
              Nonaktif = masih berupa draft.
            </span>
          </span>
        </label>
      </section>

      <div className="flex items-center justify-end gap-2">
        <Link
          href="/dashboard/kerja-sama/kegiatan"
          className={buttonVariants({ variant: "outline" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Tambah Kegiatan"}
        </Button>
      </div>
    </form>
  );
}
