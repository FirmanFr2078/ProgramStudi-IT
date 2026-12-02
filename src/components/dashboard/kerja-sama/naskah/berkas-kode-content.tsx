"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2Icon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileIcon,
  Loader2Icon,
  StarIcon,
  Trash2Icon,
  UploadCloudIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBerkas } from "@/hooks/dashboard/kerja-sama/use-berkas";
import { salinKeClipboard, useKodeUnduh } from "@/hooks/dashboard/kerja-sama/use-kode-unduh";
import { JENIS_BERKAS_NASKAH, type JenisBerkas, type NaskahAdmin } from "@/types";

function formatUkuran(bytes: number | null) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function BerkasKodeContent({ naskah }: { naskah: NaskahAdmin }) {
  const { data, isSaving, errorMessage, tambahFile, tambahTautan, hapus, jadikanUtama, buka } =
    useBerkas({ induk: "naskah", id: naskah.id }, naskah.berkas);

  const [mode, setMode] = useState<"file" | "tautan">("file");
  const [jenis, setJenis] = useState<JenisBerkas>(JENIS_BERKAS_NASKAH[0]);
  const [label, setLabel] = useState("");
  const [tautan, setTautan] = useState("");
  const [utama, setUtama] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);
  const dropId = `berkas-file-${naskah.id}`;

  const bisaUtama = jenis === "Naskah" && mode === "file";

  function resetForm() {
    setLabel("");
    setTautan("");
    setUtama(false);
    setPendingFile(null);
  }

  function pickFile(file: File | undefined) {
    if (!file) return;
    setPendingFile(file);
  }

  async function handleUnggah() {
    if (!pendingFile || !label.trim()) return;
    const ok = await tambahFile({ file: pendingFile, jenis, label, utama: bisaUtama ? utama : false });
    if (ok) {
      setSukses(label);
      resetForm();
      setTimeout(() => setSukses(null), 2500);
    }
  }

  async function handleTautanSubmit() {
    if (!tautan.trim() || !label.trim()) return;
    const ok = await tambahTautan({ tautan, jenis, label });
    if (ok) {
      setSukses(label);
      resetForm();
      setTimeout(() => setSukses(null), 2500);
    }
  }

  // --- Kode unduh (hanya generate, riwayat lengkap ada di tab "Kode" di halaman utama) ---
  const {
    isSaving: isSavingKode,
    errorMessage: kodeErrorMessage,
    kodeBaru,
    buat,
    tutupKodeBaru,
  } = useKodeUnduh(naskah.id, { pollingMs: 0 });
  const [peminta, setPeminta] = useState("");
  const [catatan, setCatatan] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleBuatKode() {
    const ok = await buat({ peminta, catatan: catatan.trim() || undefined });
    if (ok) {
      setPeminta("");
      setCatatan("");
    }
  }

  async function handleSalin() {
    if (!kodeBaru) return;
    const ok = await salinKeClipboard(kodeBaru.kode);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h3 className="font-heading text-sm font-semibold">Berkas</h3>

        {errorMessage && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {errorMessage}
          </p>
        )}

        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada berkas.</p>
        ) : (
          <div className="space-y-1.5">
            {data.map((berkas) => (
              <div key={berkas.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <FileIcon className="size-4 shrink-0 text-muted-foreground" />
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
                  {berkas.jenis === "Naskah" && berkas.path && !berkas.utama && (
                    <Button type="button" variant="ghost" size="icon-xs" title="Jadikan utama" onClick={() => jadikanUtama(berkas.id)}>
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
        )}

        {sukses && (
          <div className="flex items-center gap-2 rounded-lg border border-lime/40 bg-lime/10 px-3 py-2 text-xs text-lime">
            <CheckCircle2Icon className="size-4 shrink-0" />
            Berhasil ditambahkan: <span className="font-medium">{sukses}</span>
          </div>
        )}

        <div className="space-y-3 rounded-xl border border-dashed p-3">
          <div className="flex flex-wrap items-center gap-2">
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

          <div>
            <Input placeholder="Label berkas" value={label} onChange={(e) => setLabel(e.target.value)} />
            <p className="mt-1 text-xs text-muted-foreground">Wajib diisi dulu -- jadi nama yang tampil di daftar di atas.</p>
          </div>

          {bisaUtama && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input type="checkbox" checked={utama} onChange={(e) => setUtama(e.target.checked)} className="size-3.5" />
              Jadikan berkas utama (yang diunduh lewat kode di landing)
            </label>
          )}
          {!bisaUtama && jenis === "Naskah" && mode === "tautan" && (
            <p className="text-xs text-muted-foreground">
              Tautan tidak bisa dijadikan berkas utama -- kode unduh cuma bisa menyajikan file yang diunggah.
            </p>
          )}

          {mode === "file" ? (
            <>
              <label
                htmlFor={dropId}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  pickFile(e.dataTransfer.files?.[0]);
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
                    pickFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </label>

              {pendingFile && (
                <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2 text-xs">
                    <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate font-medium">{pendingFile.name}</span>
                    <span className="shrink-0 text-muted-foreground">({formatUkuran(pendingFile.size)})</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button type="button" variant="ghost" size="icon-xs" onClick={() => setPendingFile(null)} disabled={isSaving}>
                      <XIcon />
                    </Button>
                    <Button type="button" size="sm" disabled={isSaving || !label.trim()} onClick={handleUnggah}>
                      {isSaving ? (
                        <>
                          <Loader2Icon className="size-3.5 animate-spin" /> Mengunggah...
                        </>
                      ) : (
                        "Unggah"
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Input placeholder="https://..." value={tautan} onChange={(e) => setTautan(e.target.value)} className="flex-1" />
              <Button type="button" size="sm" disabled={isSaving || !tautan.trim() || !label.trim()} onClick={handleTautanSubmit}>
                {isSaving ? <Loader2Icon className="size-3.5 animate-spin" /> : "Simpan"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3 border-t pt-4">
        <h3 className="font-heading text-sm font-semibold">Kode Unduh</h3>

        {!naskah.bisaDiunduh ? (
          <p className="text-xs text-muted-foreground">
            Bisa dibuat begitu ada berkas utama (file jenis &quot;Naskah&quot; yang dicentang &quot;jadikan utama&quot;) di atas.
          </p>
        ) : (
          <>
            {kodeErrorMessage && <p className="text-xs text-destructive">{kodeErrorMessage}</p>}
            {kodeBaru ? (
              <div className="rounded-xl border border-lime/40 bg-lime/10 px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  Catat sekarang untuk <span className="font-medium text-foreground">{kodeBaru.peminta}</span> -- tidak akan
                  tampil lagi setelah ditutup.
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="font-mono text-lg font-bold tracking-widest">{kodeBaru.kode}</p>
                  <Button type="button" variant="outline" size="sm" onClick={handleSalin}>
                    {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                    {copied ? "Tersalin" : "Salin"}
                  </Button>
                </div>
                <Button type="button" size="sm" variant="ghost" className="mt-2" onClick={tutupKodeBaru}>
                  Selesai
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-40 flex-1">
                  <label className="text-xs text-muted-foreground">Nama peminta</label>
                  <Input value={peminta} onChange={(e) => setPeminta(e.target.value)} placeholder="Mis. Budi (Universitas X)" />
                </div>
                <div className="min-w-32 flex-1">
                  <label className="text-xs text-muted-foreground">Catatan (opsional)</label>
                  <Input value={catatan} onChange={(e) => setCatatan(e.target.value)} />
                </div>
                <Button type="button" size="sm" disabled={isSavingKode || !peminta.trim()} onClick={handleBuatKode}>
                  {isSavingKode ? "Membuat..." : "Buat Kode"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}