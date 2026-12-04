"use client";

import { useId, useState } from "react";
import { FileIcon, LinkIcon, Trash2Icon, UploadCloudIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "cn";
import { JENIS_BERKAS_NASKAH, type JenisBerkas } from "@/types";

export type ItemRencana = {
  id: string;
  jenis: JenisBerkas;
  label: string;
  utama: boolean;
} & ({ kind: "file"; file: File } | { kind: "tautan"; tautan: string });

export type KodeIntent = { peminta: string; catatan: string } | null;

type RencanaBerkasKodeProps = {
  rencana: ItemRencana[];
  onUbahRencana: (next: ItemRencana[]) => void;
  kodeIntent: KodeIntent;
  onUbahKodeIntent: (next: KodeIntent) => void;
};

function formatUkuran(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Formulir "rencana" berkas & kode untuk Section B wizard Tambah Naskah. SEMUA
 * yang ditambahkan di sini cuma disimpan di memori React (state `rencana` di
 * `tambah-naskah-wizard.tsx`) -- TIDAK ADA satu pun panggilan API di file ini.
 * Upload/kode yang sebenarnya baru terjadi di `KomitTahapAkhir` (dalam
 * `tambah-naskah-wizard.tsx`) setelah tombol Kirim diklik dan naskahnya sendiri
 * sudah tersimpan.
 */
export function RencanaBerkasKode({
  rencana,
  onUbahRencana,
  kodeIntent,
  onUbahKodeIntent,
}: RencanaBerkasKodeProps) {
  const dropId = useId();
  const [jenis, setJenis] = useState<JenisBerkas>(JENIS_BERKAS_NASKAH[0]);
  const [mode, setMode] = useState<"file" | "tautan">("file");
  const [label, setLabel] = useState("");
  const [tautan, setTautan] = useState("");
  const [utama, setUtama] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const bisaUtama = jenis === "Naskah";
  const adaUtamaDirencanakan = rencana.some((item) => item.utama);

  function resetForm() {
    setLabel("");
    setTautan("");
    setUtama(false);
    setPendingFile(null);
  }

  function tambahKeRencana() {
    if (!label.trim()) return;
    if (mode === "file") {
      if (!pendingFile) return;
      onUbahRencana([
        ...rencana,
        { id: crypto.randomUUID(), kind: "file", file: pendingFile, jenis, label, utama: bisaUtama ? utama : false },
      ]);
    } else {
      if (!tautan.trim()) return;
      onUbahRencana([...rencana, { id: crypto.randomUUID(), kind: "tautan", tautan, jenis, label, utama: false }]);
    }
    resetForm();
  }

  function hapusRencana(id: string) {
    onUbahRencana(rencana.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-xl border border-dashed p-4">
        <div className="flex flex-wrap gap-3">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Jenis berkas</label>
            <Select value={jenis} onValueChange={(v) => v && setJenis(v as JenisBerkas)}>
              <SelectTrigger className="w-44">
                <SelectValue items={JENIS_BERKAS_NASKAH.map((item) => ({ value: item, label: item }))} />
              </SelectTrigger>
              <SelectContent>
                {JENIS_BERKAS_NASKAH.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Cara menambahkan</label>
            <div className="flex rounded-lg border p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode("file")}
                className={cn("rounded-md px-2.5 py-1.5 outline-none transition-colors", mode === "file" ? "bg-muted font-medium" : "text-muted-foreground")}
              >
                Unggah File
              </button>
              <button
                type="button"
                onClick={() => setMode("tautan")}
                className={cn("rounded-md px-2.5 py-1.5 outline-none transition-colors", mode === "tautan" ? "bg-muted font-medium" : "text-muted-foreground")}
              >
                Tautan
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Label berkas</label>
          <Input placeholder="Mis. Naskah final" value={label} onChange={(e) => setLabel(e.target.value)} autoComplete="off" />
        </div>

        {mode === "file" ? (
          <div className="space-y-3">
            <label
              htmlFor={dropId}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) setPendingFile(file);
              }}
              className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed p-4 text-center transition-colors hover:border-lime hover:bg-lime/5"
            >
              <UploadCloudIcon className="size-5 text-muted-foreground" />
              <span className="text-xs font-medium">Klik untuk pilih file, atau tarik ke sini</span>
              <span className="text-xs text-muted-foreground">PDF, JPG, PNG, atau WEBP -- maksimal 4 MB</span>
              <input
                id={dropId}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) setPendingFile(file);
                }}
                className="sr-only"
              />
            </label>

            {bisaUtama && (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={utama} onChange={(e) => setUtama(e.target.checked)} className="size-3.5" />
                Jadikan berkas utama (yang diunduh lewat kode di landing)
              </label>
            )}

            {pendingFile && (
              <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                <span className="truncate font-medium">{pendingFile.name}</span>
                <span className="text-muted-foreground">({formatUkuran(pendingFile.size)})</span>
              </div>
            )}
          </div>
        ) : (
          <Input placeholder="https://..." value={tautan} onChange={(e) => setTautan(e.target.value)} autoComplete="off" />
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={tambahKeRencana}
            disabled={!label.trim() || (mode === "file" ? !pendingFile : !tautan.trim())}
            className="rounded-lg bg-lime/15 px-3 py-1.5 text-xs font-medium text-lime transition-colors hover:bg-lime/25 disabled:opacity-40"
          >
            + Tambah ke rencana
          </button>
        </div>
      </div>

      {rencana.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Rencana berkas ({rencana.length})</p>
          {rencana.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                {item.kind === "file" ? (
                  <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                ) : (
                  <LinkIcon className="size-4 shrink-0 text-muted-foreground" />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.jenis}
                    {item.utama ? " · Utama" : ""}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => hapusRencana(item.id)} className="shrink-0 text-muted-foreground hover:text-destructive">
                <Trash2Icon className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3 border-t pt-4">
        <h3 className="font-heading text-sm font-semibold">Kode Unduh (opsional)</h3>
        {!adaUtamaDirencanakan ? (
          <p className="text-xs text-muted-foreground">
            Rencanakan dulu satu berkas utama (jenis &quot;Naskah&quot;, dicentang &quot;jadikan utama&quot;) di atas kalau
            mau langsung buat kode sekalian.
          </p>
        ) : (
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={kodeIntent !== null}
                onChange={(e) => onUbahKodeIntent(e.target.checked ? { peminta: "", catatan: "" } : null)}
                className="size-3.5"
              />
              Buat kode unduh sekalian setelah berkas tersimpan
            </label>
            {kodeIntent !== null && (
              <div className="flex flex-wrap gap-2">
                <div className="min-w-40 flex-1">
                  <label className="text-xs text-muted-foreground">Nama peminta</label>
                  <Input
                    value={kodeIntent.peminta}
                    onChange={(e) => onUbahKodeIntent({ ...kodeIntent, peminta: e.target.value })}
                    placeholder="Mis. Budi (Universitas X)"
                    autoComplete="off"
                  />
                </div>
                <div className="min-w-32 flex-1">
                  <label className="text-xs text-muted-foreground">Catatan (opsional)</label>
                  <Input
                    value={kodeIntent.catatan}
                    onChange={(e) => onUbahKodeIntent({ ...kodeIntent, catatan: e.target.value })}
                    autoComplete="off"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}