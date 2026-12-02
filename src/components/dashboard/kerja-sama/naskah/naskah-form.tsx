"use client";

import { useRef, type ChangeEvent } from "react";
import Link from "next/link";
import { ImageUpIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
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
import { useNaskahForm } from "@/hooks/dashboard/kerja-sama/use-naskah-form";
import { useNaskahOpsi } from "@/hooks/dashboard/kerja-sama/use-naskah-opsi";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";
import { useDosenList } from "@/hooks/dashboard/sdm/use-dosen-list";
import {
  INDUK_NASKAH,
  JENIS_NASKAH,
  JENIS_NASKAH_LABEL,
  STATUS_NASKAH,
  type NaskahAdmin,
} from "@/types";

import { BentukChecklist } from "./bentuk-checklist";

type NaskahFormProps = {
  initial?: NaskahAdmin;
  perpanjangDari?: NaskahAdmin;
  mitraIdAwal?: string;
};

export function NaskahForm({
  initial,
  perpanjangDari,
  mitraIdAwal,
}: NaskahFormProps) {
  const {
    values,
    setField,
    setMitraId,
    setJenis,
    previewUrl,
    setPreviewFile,
    removePreview,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  } = useNaskahForm({ initial, perpanjangDari, mitraId: mitraIdAwal });

  const { data: mitraList } = useMitraList();
  const { data: naskahOpsi } = useNaskahOpsi(values.mitraId);
  const { data: dosenList } = useDosenList();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const aturanInduk = INDUK_NASKAH[values.jenis];
  const opsiInduk = naskahOpsi.filter(
    (opsi) =>
      aturanInduk.allowed.includes(opsi.jenis) && opsi.id !== initial?.id,
  );
  const opsiPerpanjangan = naskahOpsi.filter((opsi) => opsi.id !== initial?.id);

  function handlePreviewChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const error = setPreviewFile(file);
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
        <h2 className="font-heading text-sm font-semibold">Identitas Naskah</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Mitra"
            htmlFor="mitraId"
            required
            error={fieldErrors.mitraId?.[0]}
          >
            {isEditing ? (
              <Input value={initial?.mitraNama ?? ""} disabled />
            ) : (
              <Select
                value={values.mitraId}
                onValueChange={(v) => v && setMitraId(v)}
              >
                <SelectTrigger id="mitraId" className="w-full">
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
            label="Jenis Naskah"
            htmlFor="jenis"
            required
            error={fieldErrors.jenis?.[0]}
          >
            <Select
              value={values.jenis}
              onValueChange={(v) => v && setJenis(v as typeof values.jenis)}
            >
              <SelectTrigger id="jenis" className="w-full">
                <SelectValue
                  items={JENIS_NASKAH.map((item) => ({
                    value: item,
                    label: JENIS_NASKAH_LABEL[item],
                  }))}
                />
              </SelectTrigger>
              <SelectContent>
                {JENIS_NASKAH.map((item) => (
                  <SelectItem key={item} value={item}>
                    {JENIS_NASKAH_LABEL[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Judul"
            htmlFor="judul"
            required
            error={fieldErrors.judul?.[0]}
            className="sm:col-span-2"
          >
            <Input
              id="judul"
              value={values.judul}
              onChange={(e) => setField("judul", e.target.value)}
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
                {STATUS_NASKAH.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          {aturanInduk.allowed.length > 0 && (
            <FormField
              label="Naskah Induk"
              htmlFor="indukId"
              required={aturanInduk.required}
              error={fieldErrors.indukId?.[0]}
              hint={!values.mitraId ? "Pilih mitra dulu." : undefined}
            >
              <Select
                value={values.indukId || "kosong"}
                onValueChange={(v) =>
                  setField("indukId", v === "kosong" || !v ? "" : v)
                }
              >
                <SelectTrigger
                  id="indukId"
                  className="w-full"
                  disabled={!values.mitraId}
                >
                  <SelectValue
                    placeholder="Pilih naskah induk"
                    items={[
                      ...(!aturanInduk.required
                        ? [{ value: "kosong", label: "Tanpa induk" }]
                        : []),
                      ...opsiInduk.map((opsi) => ({
                        value: opsi.id,
                        label: `${JENIS_NASKAH_LABEL[opsi.jenis]} — ${opsi.judul}`,
                      })),
                    ]}
                  />
                </SelectTrigger>
                <SelectContent>
                  {!aturanInduk.required && (
                    <SelectItem value="kosong">Tanpa induk</SelectItem>
                  )}
                  {opsiInduk.map((opsi) => (
                    <SelectItem key={opsi.id} value={opsi.id}>
                      {JENIS_NASKAH_LABEL[opsi.jenis]} — {opsi.judul}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          )}

          <FormField
            label="Perpanjangan Dari"
            htmlFor="perpanjanganDariId"
            hint="Opsional. Isi kalau naskah ini memperpanjang naskah lama."
            error={fieldErrors.perpanjanganDariId?.[0]}
          >
            <Select
              value={values.perpanjanganDariId || "kosong"}
              onValueChange={(v) =>
                setField("perpanjanganDariId", v === "kosong" || !v ? "" : v)
              }
            >
              <SelectTrigger
                id="perpanjanganDariId"
                className="w-full"
                disabled={!values.mitraId}
              >
                <SelectValue
                  placeholder="Tidak ada"
                  items={[
                    { value: "kosong", label: "Tidak ada" },
                    ...opsiPerpanjangan.map((opsi) => ({
                      value: opsi.id,
                      label: `${JENIS_NASKAH_LABEL[opsi.jenis]} — ${opsi.judul}`,
                    })),
                  ]}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kosong">Tidak ada</SelectItem>
                {opsiPerpanjangan.map((opsi) => (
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
          Nomor &amp; Tanda Tangan
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Nomor Naskah (Prodi)"
            htmlFor="nomorProdi"
            error={fieldErrors.nomorProdi?.[0]}
          >
            <Input
              id="nomorProdi"
              value={values.nomorProdi}
              onChange={(e) => setField("nomorProdi", e.target.value)}
            />
          </FormField>
          <FormField
            label="Nomor Naskah (Mitra)"
            htmlFor="nomorMitra"
            error={fieldErrors.nomorMitra?.[0]}
          >
            <Input
              id="nomorMitra"
              value={values.nomorMitra}
              onChange={(e) => setField("nomorMitra", e.target.value)}
            />
          </FormField>
          <FormField
            label="Tempat Tanda Tangan"
            htmlFor="tempatTtd"
            error={fieldErrors.tempatTtd?.[0]}
          >
            <Input
              id="tempatTtd"
              value={values.tempatTtd}
              onChange={(e) => setField("tempatTtd", e.target.value)}
            />
          </FormField>
          <FormField
            label="Tanggal Tanda Tangan"
            htmlFor="tanggalTtd"
            error={fieldErrors.tanggalTtd?.[0]}
          >
            <Input
              id="tanggalTtd"
              type="date"
              value={values.tanggalTtd}
              onChange={(e) => setField("tanggalTtd", e.target.value)}
            />
          </FormField>
          <FormField
            label="Penandatangan Prodi"
            htmlFor="ttdProdi"
            error={fieldErrors.ttdProdi?.[0]}
          >
            <Input
              id="ttdProdi"
              value={values.ttdProdi}
              onChange={(e) => setField("ttdProdi", e.target.value)}
            />
          </FormField>
          <FormField
            label="Penandatangan Mitra"
            htmlFor="ttdMitra"
            error={fieldErrors.ttdMitra?.[0]}
          >
            <Input
              id="ttdMitra"
              value={values.ttdMitra}
              onChange={(e) => setField("ttdMitra", e.target.value)}
            />
          </FormField>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Masa Berlaku</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Tanggal Mulai"
            htmlFor="mulai"
            required
            error={fieldErrors.mulai?.[0]}
          >
            <Input
              id="mulai"
              type="date"
              value={values.mulai}
              onChange={(e) => setField("mulai", e.target.value)}
            />
          </FormField>
          <FormField
            label="Tanggal Berakhir"
            htmlFor="berakhir"
            hint="Kosongkan untuk tanpa batas waktu."
            error={fieldErrors.berakhir?.[0]}
          >
            <Input
              id="berakhir"
              type="date"
              value={values.berakhir}
              onChange={(e) => setField("berakhir", e.target.value)}
            />
          </FormField>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">
          Ruang Lingkup &amp; Penanggung Jawab
        </h2>
        <FormField
          label="Ruang Lingkup"
          htmlFor="ruangLingkup"
          error={fieldErrors.ruangLingkup?.[0]}
        >
          <Textarea
            id="ruangLingkup"
            rows={4}
            value={values.ruangLingkup}
            onChange={(e) => setField("ruangLingkup", e.target.value)}
          />
        </FormField>
        <FormField
          label="Pembiayaan"
          htmlFor="pembiayaan"
          error={fieldErrors.pembiayaan?.[0]}
        >
          <Input
            id="pembiayaan"
            value={values.pembiayaan}
            onChange={(e) => setField("pembiayaan", e.target.value)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Dosen Penanggung Jawab"
            htmlFor="pjDosenId"
            error={fieldErrors.pjDosenId?.[0]}
          >
            <Select
              value={values.pjDosenId || "kosong"}
              onValueChange={(v) =>
                setField("pjDosenId", v === "kosong" || !v ? "" : v)
              }
            >
              <SelectTrigger id="pjDosenId" className="w-full">
                <SelectValue
                  placeholder="Tidak ada"
                  items={[
                    { value: "kosong", label: "Tidak ada" },
                    ...dosenList.map((d) => ({ value: d.id, label: d.nama })),
                  ]}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kosong">Tidak ada</SelectItem>
                {dosenList.map((dosen) => (
                  <SelectItem key={dosen.id} value={dosen.id}>
                    {dosen.nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField
            label="Penanggung Jawab Mitra"
            htmlFor="pjMitra"
            error={fieldErrors.pjMitra?.[0]}
          >
            <Input
              id="pjMitra"
              value={values.pjMitra}
              onChange={(e) => setField("pjMitra", e.target.value)}
            />
          </FormField>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">
          Bentuk Kerja Sama
        </h2>
        {fieldErrors.bentukIds && (
          <p className="text-xs text-destructive">{fieldErrors.bentukIds[0]}</p>
        )}
        <BentukChecklist
          value={values.bentukIds}
          onChange={(v) => setField("bentukIds", v)}
        />
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">
          Pratinjau (Banner Kartu)
        </h2>
        <div className="flex items-center gap-4">
          <div className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Pratinjau naskah"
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
            onChange={handlePreviewChange}
            className="hidden"
          />
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Pilih Gambar
            </Button>
            {previewUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removePreview}
              >
                Hapus
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-sm font-semibold">Catatan Internal</h2>
        <FormField
          label="Catatan"
          htmlFor="catatanInternal"
          error={fieldErrors.catatanInternal?.[0]}
        >
          <Textarea
            id="catatanInternal"
            rows={3}
            value={values.catatanInternal}
            onChange={(e) => setField("catatanInternal", e.target.value)}
          />
        </FormField>
      </section>

      <div className="flex items-center justify-end gap-2">
        <Link
          href="/dashboard/kerja-sama/naskah"
          className={buttonVariants({ variant: "outline" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Tambah Naskah"}
        </Button>
      </div>
    </form>
  );
}
