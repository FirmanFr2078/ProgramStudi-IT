"use client";

import { useMemo, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, ArrowUpDownIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatSisaDetik } from "@/hooks/dashboard/kerja-sama/use-kode-unduh";
import { useSemuaKodeUnduh } from "@/hooks/dashboard/kerja-sama/use-semua-kode-unduh";
import type { NaskahAdmin, StatusKode } from "@/types";

const STATUS_LABEL: Record<StatusKode, string> = {
  Aktif: "Bisa Dipakai",
  "Dalam Masa Unduh": "Sedang Diunduh",
  Habis: "Sudah Habis",
  Dicabut: "Dicabut",
};

const STATUS_VARIANT: Record<
  StatusKode,
  { variant: "default" | "destructive" | "secondary" | "outline"; className?: string }
> = {
  Aktif: { variant: "default" },
  "Dalam Masa Unduh": { variant: "outline", className: "border-amber-500/50 text-amber-600" },
  Habis: { variant: "secondary" },
  Dicabut: { variant: "destructive" },
};

type Kolom = "peminta" | "naskahJudul" | "createdAt" | "jumlahUnduhan";

function formatWaktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function IkonUrut({
  kolom,
  sortKey,
  sortArah,
}: {
  kolom: Kolom;
  sortKey: Kolom;
  sortArah: "asc" | "desc";
}) {
  if (sortKey !== kolom) return <ArrowUpDownIcon className="size-3 text-muted-foreground/50" />;
  return sortArah === "asc" ? <ArrowUpIcon className="size-3" /> : <ArrowDownIcon className="size-3" />;
}

export function KodeUnduhTable({ naskahList }: { naskahList: NaskahAdmin[] }) {
  const { items, isLoading, errorMessage, cabut } = useSemuaKodeUnduh(naskahList);
  const [cari, setCari] = useState("");
  const [sortKey, setSortKey] = useState<Kolom>("createdAt");
  const [sortArah, setSortArah] = useState<"asc" | "desc">("desc");

  function urutkanDari(kolom: Kolom) {
    if (sortKey === kolom) setSortArah((arah) => (arah === "asc" ? "desc" : "asc"));
    else {
      setSortKey(kolom);
      setSortArah("asc");
    }
  }

  const ditampilkan = useMemo(() => {
    const q = cari.trim().toLowerCase();
    const hasil = q
      ? items.filter(
          (item) =>
            item.peminta.toLowerCase().includes(q) ||
            item.naskahJudul.toLowerCase().includes(q) ||
            item.mitraNama.toLowerCase().includes(q),
        )
      : items;

    return [...hasil].sort((a, b) => {
      const arah = sortArah === "asc" ? 1 : -1;
      if (sortKey === "jumlahUnduhan") return (a.jumlahUnduhan - b.jumlahUnduhan) * arah;
      return a[sortKey].localeCompare(b[sortKey]) * arah;
    });
  }, [items, cari, sortKey, sortArah]);

  return (
    <section className="space-y-3 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-sm font-semibold">Kode Unduh</h2>
          <p className="text-xs text-muted-foreground">
            Semua kode yang pernah dibuat untuk naskah mana pun. Buat kode baru lewat kartu
            naskahnya di halaman Naskah.
          </p>
        </div>
        <Input placeholder="Cari peminta atau naskah..." value={cari} onChange={(e) => setCari(e.target.value)} className="w-64" />
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {isLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Memuat kode unduh...</p>
      ) : ditampilkan.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {items.length === 0 ? "Belum ada kode dibuat." : "Tidak ada yang cocok dengan pencarian."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="w-10 py-2 font-normal">No.</th>
                <th className="py-2 font-normal">
                  <button type="button" className="flex items-center gap-1" onClick={() => urutkanDari("peminta")}>
                    Peminta <IkonUrut kolom="peminta" sortKey={sortKey} sortArah={sortArah} />
                  </button>
                </th>
                <th className="py-2 font-normal">
                  <button type="button" className="flex items-center gap-1" onClick={() => urutkanDari("naskahJudul")}>
                    Naskah <IkonUrut kolom="naskahJudul" sortKey={sortKey} sortArah={sortArah} />
                  </button>
                </th>
                <th className="py-2 font-normal">Catatan</th>
                <th className="py-2 font-normal">Status</th>
                <th className="py-2 font-normal">
                  <button type="button" className="flex items-center gap-1" onClick={() => urutkanDari("createdAt")}>
                    Dibuat <IkonUrut kolom="createdAt" sortKey={sortKey} sortArah={sortArah} />
                  </button>
                </th>
                <th className="py-2 font-normal">
                  <button type="button" className="flex items-center gap-1" onClick={() => urutkanDari("jumlahUnduhan")}>
                    Unduhan <IkonUrut kolom="jumlahUnduhan" sortKey={sortKey} sortArah={sortArah} />
                  </button>
                </th>
                <th className="py-2 text-right font-normal">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {ditampilkan.map((item, index) => {
                const status = STATUS_VARIANT[item.status];
                const bisaDitutup = item.status === "Aktif" || item.status === "Dalam Masa Unduh";
                return (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="py-2.5 text-xs text-muted-foreground">{index + 1}</td>
                    <td className="py-2.5">
                      <span className="font-medium">{item.peminta}</span>
                      <span className="ml-1.5 font-mono text-xs text-muted-foreground">****{item.petunjuk}</span>
                    </td>
                    <td className="py-2.5">
                      <span className="block max-w-56 truncate">{item.naskahJudul}</span>
                      <span className="block text-xs text-muted-foreground">{item.mitraNama}</span>
                    </td>
                    <td className="max-w-40 truncate py-2.5 text-muted-foreground">{item.catatan ?? "-"}</td>
                    <td className="py-2.5">
                      <Badge variant={status.variant} className={status.className}>
                        {STATUS_LABEL[item.status]}
                        {item.status === "Dalam Masa Unduh" && item.sisaDetik !== null
                          ? ` · ${formatSisaDetik(item.sisaDetik)}`
                          : ""}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-xs whitespace-nowrap text-muted-foreground">{formatWaktu(item.createdAt)}</td>
                    <td className="py-2.5 text-xs text-muted-foreground">{item.jumlahUnduhan}x</td>
                    <td className="py-2.5 text-right">
                      {bisaDitutup && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => cabut(item.id)}>
                          Tutup Akses
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}