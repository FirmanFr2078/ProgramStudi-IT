"use client";

import { useEffect, useRef, useState } from "react";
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
import { cn } from "cn";
import { useBerkas } from "@/hooks/dashboard/kerja-sama/use-berkas";
import { salinKeClipboard, useKodeUnduh } from "@/hooks/dashboard/kerja-sama/use-kode-unduh";
import { JENIS_BERKAS_NASKAH, type JenisBerkas, type NaskahAdmin } from "@/types";

function formatUkuran(bytes: number | null) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Scrollbar custom (tipis, warna ngikut tema) -- gantiin scrollbar bawaan browser,
// tapi tetap elemen <div> biasa (bukan komponen ScrollArea) supaya scrollHeight
// gampang dibaca langsung buat deteksi fade.
const SCROLLBAR_HALUS = cn(
  "[scrollbar-width:thin] [scrollbar-color:var(--border)_transparent]",
  "[&::-webkit-scrollbar]:w-1.5",
  "[&::-webkit-scrollbar-track]:bg-transparent",
  "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border",
  "hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40",
);

export function BerkasKodeContent({ naskah }: { naskah: NaskahAdmin }) {
  const { data, isSaving, errorMessage, tambahFile, tambahTautan, hapus, jadikanUtama, buka } =
    useBerkas({ induk: "naskah", id: naskah.id }, naskah.berkas);

  const bisaDiunduh = data.some((b) => b.jenis === "Naskah" && b.utama && b.path);

  const [tab, setTab] = useState<"upload" | "file">("upload");
  const [jenis, setJenis] = useState<JenisBerkas>(JENIS_BERKAS_NASKAH[0]);
  const [mode, setMode] = useState<"file" | "tautan">("file");
  const [label, setLabel] = useState("");
  const [tautan, setTautan] = useState("");
  const [utama, setUtama] = useState(false);
  const [bagikanTautan, setBagikanTautan] = useState(false); // placeholder UI, belum fungsional
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);
  const dropId = `berkas-file-${naskah.id}`;

  const bisaUtama = jenis === "Naskah" && mode === "file";
  const bisaBagikanTautan = jenis === "Naskah" && mode === "tautan";

  function resetForm() {
    setLabel("");
    setTautan("");
    setUtama(false);
    setBagikanTautan(false);
    setPendingFile(null);
  }

  async function handleUnggah() {
    if (!pendingFile || !label.trim()) return;
    const ok = await tambahFile({ file: pendingFile, jenis, label, utama: bisaUtama ? utama : false });
    if (ok) {
      setSukses(label);
      resetForm();
      setTab("file");
      setTimeout(() => setSukses(null), 2500);
    }
  }

  async function handleTautanSubmit() {
    if (!tautan.trim() || !label.trim()) return;
    const ok = await tambahTautan({ tautan, jenis, label });
    if (ok) {
      setSukses(label);
      resetForm();
      setTab("file");
      setTimeout(() => setSukses(null), 2500);
    }
  }

  const { isSaving: isSavingKode, errorMessage: kodeErrorMessage, kodeBaru, buat, tutupKodeBaru } =
    useKodeUnduh(naskah.id, { pollingMs: 0 });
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

  // Tinggi acuan: diukur dari tinggi ASLI tab "Upload" yang lagi tampil (ikut berubah
  // otomatis kalau mode file/tautan bikin kontennya lebih pendek/panjang), lalu
  // dipakai sebagai tinggi tetap untuk tab "File" -- jadi pindah tab Upload<->File ga
  // bikin dialog melompat, dan daftar File yang kepanjangan tinggal discroll.
  const uploadRef = useRef<HTMLDivElement>(null);
  const fileListRef = useRef<HTMLDivElement>(null);
  const [tinggiAcuan, setTinggiAcuan] = useState<number>();
  const [fileOverflow, setFileOverflow] = useState(false);

  useEffect(() => {
    const el = uploadRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setTinggiAcuan(entry.contentRect.height));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = fileListRef.current;
    if (!el) return;
    setFileOverflow(el.scrollHeight > el.clientHeight + 1);
  }, [data, tinggiAcuan, tab]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative grid grid-cols-2 border-b text-sm font-medium">
        <button
          type="button"
          onClick={() => setTab("upload")}
          className={cn(
            "py-2.5 text-center outline-none transition-colors",
            tab === "upload" ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          Upload
        </button>
        <button
          type="button"
          onClick={() => setTab("file")}
          className={cn(
            "py-2.5 text-center outline-none transition-colors",
            tab === "file" ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          File ({data.length})
        </button>
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 w-1/2 bg-lime transition-transform duration-300 ease-out"
          style={{ transform: tab === "file" ? "translateX(100%)" : "translateX(0%)" }}
        />
      </div>

      {/* Upload & File ditumpuk di sel grid yang sama -- tinggi kontainer ikut yang
          sedang tampil (Upload), tab File discroll di dalam tinggi itu. */}
      <div className="relative grid items-start">
        <div
          ref={uploadRef}
          className={cn("col-start-1 row-start-1 space-y-4", tab === "upload" ? "" : "invisible pointer-events-none")}
        >
          {errorMessage && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          {sukses && (
            <div className="flex items-center gap-2 rounded-lg border border-lime/40 bg-lime/10 px-3 py-2 text-xs text-lime">
              <CheckCircle2Icon className="size-4 shrink-0" />
              Berhasil ditambahkan: <span className="font-medium">{sukses}</span>
            </div>
          )}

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
                    className={cn(
                      "rounded-md px-2.5 py-1.5 outline-none transition-colors",
                      mode === "file" ? "bg-muted font-medium" : "text-muted-foreground",
                    )}
                  >
                    Unggah File
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("tautan")}
                    className={cn(
                      "rounded-md px-2.5 py-1.5 outline-none transition-colors",
                      mode === "tautan" ? "bg-muted font-medium" : "text-muted-foreground",
                    )}
                  >
                    Tautan
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Label berkas</label>
              <Input
                placeholder="Mis. Naskah final"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                name="label-berkas"
                autoComplete="off"
              />
              <p className="text-xs text-muted-foreground">Wajib diisi dulu -- jadi nama yang tampil di tab File.</p>
            </div>

            {/* TIDAK ditumpuk lagi -- cuma satu mode yang dirender, jadi tingginya
                beneran ngikutin konten mode yang aktif, bukan ikut yang lebih panjang. */}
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
                  <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2 text-xs">
                      <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate font-medium">{pendingFile.name}</span>
                      <span className="shrink-0 text-muted-foreground">({formatUkuran(pendingFile.size)})</span>
                    </div>
                    <Button type="button" variant="ghost" size="icon-xs" onClick={() => setPendingFile(null)} disabled={isSaving}>
                      <XIcon />
                    </Button>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button type="button" size="sm" disabled={isSaving || !pendingFile || !label.trim()} onClick={handleUnggah}>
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
            ) : (
              <div className="space-y-3">
                <Input
                  placeholder="https://..."
                  value={tautan}
                  onChange={(e) => setTautan(e.target.value)}
                  name="tautan-berkas"
                  autoComplete="off"
                />

                {bisaBagikanTautan && (
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={bagikanTautan}
                      onChange={(e) => setBagikanTautan(e.target.checked)}
                      className="size-3.5"
                    />
                    Bagikan ke publik (yang diunduh lewat kode di landing)
                  </label>
                )}

                <div className="flex justify-end">
                  <Button type="button" size="sm" disabled={isSaving || !tautan.trim() || !label.trim()} onClick={handleTautanSubmit}>
                    {isSaving ? (
                      <>
                        <Loader2Icon className="size-3.5 animate-spin" /> Menyimpan...
                      </>
                    ) : (
                      "Simpan"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t pt-4">
            <h3 className="font-heading text-sm font-semibold">Kode Unduh</h3>

            {!bisaDiunduh ? (
              <p className="text-xs text-muted-foreground">
                Bisa dibuat begitu ada berkas utama (file jenis &quot;Naskah&quot; yang dicentang &quot;jadikan utama&quot;) di
                tab File.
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
                      <Input
                        value={peminta}
                        onChange={(e) => setPeminta(e.target.value)}
                        placeholder="Mis. Budi (Universitas X)"
                        name="peminta-kode"
                        autoComplete="off"
                      />
                    </div>
                    <div className="min-w-32 flex-1">
                      <label className="text-xs text-muted-foreground">Catatan (opsional)</label>
                      <Input value={catatan} onChange={(e) => setCatatan(e.target.value)} name="catatan-kode" autoComplete="off" />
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

        <div
          ref={fileListRef}
          className={cn(
            "col-start-1 row-start-1 space-y-2 overflow-y-auto pr-2",
            SCROLLBAR_HALUS,
            tab === "file" ? "" : "invisible pointer-events-none",
          )}
          style={tinggiAcuan ? { height: tinggiAcuan } : undefined}
        >
          {data.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada berkas.{" "}
              <button type="button" className="text-lime underline outline-none" onClick={() => setTab("upload")}>
                Unggah sekarang
              </button>
              .
            </p>
          ) : (
            data.map((berkas) => (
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
                    <Button type="button" variant="ghost" size="icon-xs" title="Unduh" onClick={() => buka(berkas.id)}>
                      <DownloadIcon />
                    </Button>
                  )}
                  {berkas.jenis === "Naskah" && berkas.path && !berkas.utama && (
                    <Button type="button" variant="ghost" size="icon-xs" title="Jadikan utama" onClick={() => jadikanUtama(berkas.id)}>
                      <StarIcon />
                    </Button>
                  )}
                  <Button type="button" variant="ghost" size="icon-xs" title="Hapus" onClick={() => hapus(berkas.id)}>
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {tab === "file" && fileOverflow && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-card to-transparent"
          />
        )}
      </div>
    </div>
  );
}