import { HandshakeIcon, LayersIcon, TrendingUpIcon } from "lucide-react"
import { cn } from "cn"

import { Reveal } from "@/components/landing/reveal"
import type { Mitra } from "@/lan-types"

export function KerjaSamaIntro({ data }: { data: Mitra[] }) {
  const totalKategori = new Set(data.map((m) => m.kategori)).size
  const masihBerjalan = data.filter((m) => !m.berakhir).length

  const statistik = [
    { label: "Total mitra", nilai: data.length, Ikon: HandshakeIcon, warna: "text-primary" },
    { label: "Kategori kerja sama", nilai: totalKategori, Ikon: LayersIcon, warna: "text-lavender" },
    { label: "Masih berjalan", nilai: masihBerjalan, Ikon: TrendingUpIcon, warna: "text-lime" },
  ]

  return (
    <Reveal>
      {/* Sengaja TANPA bg/border/rounded (bukan "kotak kartu" lagi) biar
          nyatu sama latar halaman, bukan nambah 1 kotak di atas grid kartu
          mitra. Full center, dan wrap rapi ke beberapa baris di layar
          sempit (gap-y lebih renggang dari gap-x biar ga kelihatan padet
          pas sudah ke-wrap). */}
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 text-center transition-all duration-200 sm:gap-x-14 pb-10">
        {statistik.map((s) => (
          <div key={s.label} className="flex items-center gap-3">
            <s.Ikon className={cn("size-5 shrink-0 sm:size-6", s.warna)} aria-hidden="true" />

            <span className="flex flex-col items-start text-left">
              <span className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                {s.nilai}
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                {s.label}
              </span>
            </span>
          </div>
        ))}
      </div>
    </Reveal>
  )
}