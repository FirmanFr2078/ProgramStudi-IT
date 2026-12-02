"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, KeyRoundIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { salinKeClipboard, useKodeUnduh } from "@/hooks/dashboard/kerja-sama/use-kode-unduh";

export function GenerateKodeDialog({ naskahId, naskahJudul }: { naskahId: string; naskahJudul: string }) {
  const [open, setOpen] = useState(false);
  const { isSaving, errorMessage, fieldErrors, kodeBaru, buat, tutupKodeBaru } = useKodeUnduh(naskahId, {
    pollingMs: 0,
  });
  const [peminta, setPeminta] = useState("");
  const [catatan, setCatatan] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleBuat() {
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
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        title="Buat kode unduh"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        <KeyRoundIcon />
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) tutupKodeBaru();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Kode Unduh</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">
              Untuk naskah &quot;{naskahJudul}&quot;.
            </p>

            {errorMessage && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errorMessage}
              </p>
            )}

            {kodeBaru ? (
              <div className="rounded-xl border border-lime/40 bg-lime/10 px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  Catat sekarang untuk <span className="font-medium text-foreground">{kodeBaru.peminta}</span> --
                  tidak akan tampil lagi setelah ditutup.
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="font-mono text-lg font-bold tracking-widest">{kodeBaru.kode}</p>
                  <Button type="button" variant="outline" size="sm" onClick={handleSalin}>
                    {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                    {copied ? "Tersalin" : "Salin"}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs text-muted-foreground">Nama peminta</label>
                  <Input value={peminta} onChange={(e) => setPeminta(e.target.value)} placeholder="Mis. Budi (Universitas X)" />
                  {fieldErrors.peminta && <p className="mt-1 text-xs text-destructive">{fieldErrors.peminta[0]}</p>}
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Catatan (opsional)</label>
                  <Input value={catatan} onChange={(e) => setCatatan(e.target.value)} />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            {kodeBaru ? (
              <Button type="button" onClick={() => setOpen(false)}>
                Selesai
              </Button>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Batal
                </Button>
                <Button type="button" disabled={isSaving || !peminta.trim()} onClick={handleBuat}>
                  {isSaving ? "Membuat..." : "Buat Kode"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}