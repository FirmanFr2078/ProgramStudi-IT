"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { DownloadIcon, FileIcon, LinkIcon, StarIcon, Trash2Icon, UploadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBerkas, type BerkasTarget } from "@/hooks/dashboard/kerja-sama/use-berkas";
import {
  JENIS_BERKAS_KEGIATAN,
  JENIS_BERKAS_NASKAH,
  type BerkasAdmin,
  type JenisBerkas,
} from "@/types";

function formatUkuran(bytes: number | null) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type BerkasPanelProps = {
  target: BerkasTarget;
  initial: BerkasAdmin[];
};

export function BerkasPanel({ target, initial }: BerkasPanelProps) {
  const { data, isSaving, errorMessage, tambahFile, tambahTautan, hapus, jadikanUtama, buka } =
    useBerkas(target, initial);

  const jenisOptions = target.induk === "naskah" ? JENIS_BERKAS_NASKAH : JENIS_BERKAS_KEGIATAN;
  const [mode, setMode] = useState<"file" | "tautan">("file");
  const [jenis, setJenis] = useState<JenisBerkas>(jenisOptions[0]);
  const [label, setLabel] = useState("");
  const [tautan, setTautan] = useState("");
  const [utama, setUtama] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setLabel("");
    setTautan("");
    setUtama(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await tambahFile({ file, jenis, label, utama });
    if (ok) resetForm();
  }

  async function handleTautanSubmit() {
    if (!tautan.trim() || !label.trim()) return;
    const ok = await tambahTautan({ tautan, jenis, label });
    if (ok) resetForm();
  }

  const bisaUtama = target.induk === "naskah" && jenis === "Naskah" && mode === "file";

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <h2 className="font-heading text-sm font-semibold">Berkas</h2>

      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="space-y-2">
        {data.length === 0 && <p className="text-sm text-muted-foreground">Belum ada berkas.</p>}
        {data.map((berkas) => (
          <div key={berkas.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              {berkas.tautan ? (
                <LinkIcon className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <FileIcon className="size-4 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{berkas.label}</p>
                <p className="text-xs text-muted-foreground">
                  {berkas.jenis}
                  {berkas.ukuran ? ` · ${formatUkuran(berkas.ukuran)}` : ""}
                  {berkas.utama ? " · Utama" : ""}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {berkas.path && (
                <Button type="button" variant="ghost" size="icon-xs" onClick={() => buka(berkas.id)}>
                  <DownloadIcon />
                </Button>
              )}
              {target.induk === "naskah" && berkas.jenis === "Naskah" && berkas.path && !berkas.utama && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  title="Jadikan utama"
                  onClick={() => jadikanUtama(berkas.id)}
                >
                  <StarIcon />
                </Button>
              )}
              <Button type="button" variant="ghost" size="icon-xs" onClick={() => hapus(berkas.id)}>
                <Trash2Icon />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-dashed p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={jenis} onValueChange={(v) => v && setJenis(v as JenisBerkas)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {jenisOptions.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex rounded-lg border p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode("file")}
              className={`rounded-md px-2 py-1 ${mode === "file" ? "bg-muted font-medium" : "text-muted-foreground"}`}
            >
              Unggah
            </button>
            <button
              type="button"
              onClick={() => setMode("tautan")}
              className={`rounded-md px-2 py-1 ${mode === "tautan" ? "bg-muted font-medium" : "text-muted-foreground"}`}
            >
              Tautan
            </button>
          </div>
        </div>

        <Input placeholder="Label berkas" value={label} onChange={(e) => setLabel(e.target.value)} />

        {bisaUtama && (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={utama}
              onChange={(e) => setUtama(e.target.checked)}
              className="size-3.5"
            />
            Jadikan berkas utama (yang diunduh lewat kode di landing)
          </label>
        )}

        {mode === "file" ? (
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={isSaving || !label.trim()}
            className="text-xs"
          />
        ) : (
          <div className="flex items-center gap-2">
            <Input
              placeholder="https://..."
              value={tautan}
              onChange={(e) => setTautan(e.target.value)}
              className="flex-1"
            />
            <Button type="button" size="sm" disabled={isSaving || !tautan.trim() || !label.trim()} onClick={handleTautanSubmit}>
              <UploadIcon className="size-3.5" /> Simpan
            </Button>
          </div>
        )}
        {!label.trim() && (
          <p className="text-xs text-muted-foreground">Isi label dulu sebelum mengunggah/menyimpan.</p>
        )}
      </div>
    </section>
  );
}