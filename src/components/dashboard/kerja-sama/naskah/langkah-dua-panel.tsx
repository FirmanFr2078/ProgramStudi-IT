"use client";

import { useEffect } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { NaskahAdmin } from "@/types";

import { BerkasKodeContent } from "./berkas-kode-content";

export function LangkahDuaPanel({ naskah }: { naskah: NaskahAdmin }) {
  // Pengaman ringan: peringatkan kalau nutup tab/reload SELAGI belum ada berkas
  // sama sekali. Data naskahnya sendiri sudah aman tersimpan -- ini cuma jaga-jaga
  // biar ga lupa kalau niatnya mau lanjut isi berkas.
  useEffect(() => {
    if (naskah.berkas.length > 0) return;
    function handler(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [naskah.berkas.length]);

  return (
    <section className="space-y-5 rounded-2xl border border-lime/40 bg-lime/5 p-5">
      <div>
        <p className="font-mono text-xs font-semibold tracking-wide text-lime">LANGKAH 2 DARI 2</p>
        <h2 className="font-heading text-sm font-semibold">Berkas &amp; Kode (opsional, bisa kapan saja)</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Data naskah sudah tersimpan. Bagian ini opsional -- bisa dilewati dan dilanjutkan nanti lewat
          ikon berkas di kartu naskahnya.
        </p>
      </div>

      <BerkasKodeContent naskah={naskah} />

      <div className="flex justify-end">
        <Link href="/dashboard/kerja-sama/naskah" className={buttonVariants({ variant: "default" })}>
          Selesai
        </Link>
      </div>
    </section>
  );
}