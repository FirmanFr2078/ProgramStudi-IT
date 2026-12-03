"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { salinKeClipboard, useKodeUnduh } from "@/hooks/dashboard/kerja-sama/use-kode-unduh";
import type { NaskahAdmin } from "@/types";

function FormIsi({
  naskah,
  onSelesai,
}: {
  naskah: NaskahAdmin;
  onSelesai: () => void;
}) {
  const { isSaving, errorMessage, kodeBaru, buat, tutupKodeBaru } = useKodeUnduh(naskah.id, { pollingMs: 0 });
  const [peminta, setPeminta] = useState("");
  const [catatan, setCatatan] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleBuat() {
    await buat({ peminta, catatan: catatan.trim() || undefined });
  }

  async function handleSalin() {
    if (!kodeBaru) return;
    const ok = await salinKeClipboard(kodeBaru.kode);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (kodeBaru) {
    return (
      <div className="space-y-3">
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
        </div>
        <DialogFooter>
          <Button
            type="button"
            onClick={() => {
              tutupKodeBaru();
              onSelesai();
            }}
          >
            Selesai
          </Button>
        </DialogFooter>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {errorMessage && <p className="text-xs text-destructive">{errorMessage}</p>}
      <div>
        <label className="text-xs text-muted-foreground">Nama peminta</label>
        <Input value={peminta} onChange={(e) => setPeminta(e.target.value)} placeholder="Mis. Budi (Universitas X)" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground">Catatan (opsional)</label>
        <Input value={catatan} onChange={(e) => setCatatan(e.target.value)} />
      </div>
      <DialogFooter>
        <Button type="button" disabled={isSaving || !peminta.trim()} onClick={handleBuat}>
          {isSaving ? "Membuat..." : "Buat Kode"}
        </Button>
      </DialogFooter>
    </div>
  );
}

export function BuatKodeDialog({ naskahList, onSelesai }: { naskahList: NaskahAdmin[]; onSelesai: () => void }) {
  const opsi = naskahList.filter((n) => n.bisaDiunduh);
  const [open, setOpen] = useState(false);
  const [naskahId, setNaskahId] = useState<string>("");

  const naskah = opsi.find((n) => n.id === naskahId);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setNaskahId("");
      onSelesai();
    }
  }

  return (
    <>
      <Button type="button" size="sm" onClick={() => setOpen(true)} disabled={opsi.length === 0}>
        <PlusIcon className="size-3.5" /> Buat Kode
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Kode Unduh</DialogTitle>
          </DialogHeader>

          {opsi.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada naskah yang punya berkas utama -- unggah dulu lewat ikon berkas di kartu naskahnya.
            </p>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">Naskah</label>
                <Select value={naskahId} onValueChange={(v) => v && setNaskahId(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder="Pilih naskah"
                      items={opsi.map((n) => ({ value: n.id, label: `${n.jenis} — ${n.judul} (${n.mitraNama})` }))}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {opsi.map((n) => (
                      <SelectItem key={n.id} value={n.id}>
                        {n.jenis} — {n.judul} ({n.mitraNama})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {naskah && <FormIsi key={naskah.id} naskah={naskah} onSelesai={() => handleOpenChange(false)} />}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}