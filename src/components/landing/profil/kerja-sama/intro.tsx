
import {
  HandshakeIcon,
  LayersIcon,
  TrendingUpIcon,
} from "lucide-react"
import { cn } from "cn"

import { Reveal } from "@/components/landing/reveal"
import type { Mitra } from "@/lan-types"

export function KerjaSamaIntro({ data }: { data: Mitra[] }) {
  const totalKategori = new Set(
    data.map((m) => m.kategori)
  ).size

  const masihBerjalan = data.filter(
    (m) => !m.berakhir
  ).length

  const statistik = [
    {
      label: "Total mitra",
      nilai: data.length,
      Ikon: HandshakeIcon,
      warna: "bg-primary/10 text-primary",
    },
    {
      label: "Kategori kerja sama",
      nilai: totalKategori,
      Ikon: LayersIcon,
      warna: "bg-lavender/10 text-lavender",
    },
    {
      label: "Masih berjalan",
      nilai: masihBerjalan,
      Ikon: TrendingUpIcon,
      warna: "bg-lime/10 text-lime",
    },
  ]

  return (
    <Reveal>
      <div className="flex flex-col gap-5 rounded-2xl border border-black/10 bg-card p-6 sm:flex-row sm:items-center dark:border-white/12">
        {statistik.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              "flex items-center gap-3 sm:px-6",
              i > 0 &&
                "sm:border-l sm:border-black/10 dark:sm:border-white/12"
            )}
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                s.warna
              )}
            >
              <s.Ikon className="size-5" aria-hidden="true" />
            </span>

            <span className="flex flex-col">
              <span className="font-heading text-xl font-bold text-foreground">
                {s.nilai}
              </span>
              <span className="text-xs text-muted-foreground">
                {s.label}
              </span>
            </span>
          </div>
        ))}
      </div>
    </Reveal>
  )
}
