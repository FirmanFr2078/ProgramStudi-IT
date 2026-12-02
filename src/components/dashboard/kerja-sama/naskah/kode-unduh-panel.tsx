"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatSisaDetik,
  salinKeClipboard,
  useKodeUnduh,
} from "@/hooks/dashboard/kerja-sama/use-kode-unduh";
import type { StatusKode } from "@/types";

const STATUS_VARIANT: Record<
  StatusKode,
  { variant: "default" | "destructive" | "secondary" | "outline"; className?: string }
> = {
  Aktif: { variant: "default" },
  "Dalam Masa Unduh": { variant: "outline", className: "border-amber-500/50 text-amber-600" },
  Habis: { variant: "secondary" },
  Dicabut: { variant: "destructive" },
};

function formatWaktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function KodeUnduhPanel({ naskahId }: { naskahId: string }) {
  const { items, isLoading, isSaving, errorMessage, fieldErrors, kodeBaru, buat, tutupKodeBaru, cabut } =
    useKodeUnduh(naskahId);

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
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <h2 className="font-heading text-sm font-semibold">Kode Unduh</h2>
      <p className="text-xs text-muted-foreground">
        Kode sekali pakai supaya mitra bisa mengunduh berkas utama naskah ini dari halaman publik.
      </p>

      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {kodeBaru && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-lime/40 bg-lime/10 px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">
              Kode untuk <span className="font-medium text-foreground">{kodeBaru.peminta}</span> -- catat sekarang,
              tidak akan tampil lagi.
            </p>
            <p className="font-mono text-lg font-bold tracking-widest">{kodeBaru.kode}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button type="button" variant="outline" size="sm" onClick={handleSalin}>
              {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
              {copied ? "Tersalin" : "Salin"}
            </Button>
            <Button type="button" variant="ghost" size="icon-xs" onClick={tutupKodeBaru}>
              <XIcon />
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed p-3">
        <div className="min-w-40 flex-1">
          <label className="text-xs text-muted-foreground">Nama peminta</label>
          <Input value={peminta} onChange={(e) => setPeminta(e.target.value)} placeholder="Mis. Budi (Universitas X)" />
          {fieldErrors.peminta && <p className="mt-1 text-xs text-destructive">{fieldErrors.peminta[0]}</p>}
        </div>
        <div className="min-w-40 flex-1">
          <label className="text-xs text-muted-foreground">Catatan (opsional)</label>
          <Input value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </div>
        <Button type="button" size="sm" disabled={isSaving || !peminta.trim()} onClick={handleBuat}>
          {isSaving ? "Membuat..." : "Buat Kode"}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Memuat riwayat...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada kode dibuat.</p>
      ) : (
        <div className="space-y-1.5">
          {items.map((item) => {
            const status = STATUS_VARIANT[item.status];
            return (
              <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">****{item.petunjuk}</span>
                    <span className="truncate text-sm font-medium">{item.peminta}</span>
                    <Badge variant={status.variant} className={status.className}>
                      {item.status}
                      {item.status === "Dalam Masa Unduh" && item.sisaDetik !== null
                        ? ` · ${formatSisaDetik(item.sisaDetik)}`
                        : ""}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Dibuat {formatWaktu(item.createdAt)} · {item.jumlahUnduhan}x diunduh
                    {item.catatan ? ` · ${item.catatan}` : ""}
                  </p>
                </div>
                {(item.status === "Aktif" || item.status === "Dalam Masa Unduh") && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => cabut(item.id)}>
                    Cabut
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}