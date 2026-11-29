import { Reveal } from "@/components/landing/reveal"
import { FasilitasCard } from "@/components/landing/fasilitas/card"
import type { Fasilitas } from "@/lan-types"

export function FasilitasGrid({ items }: { items: Fasilitas[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-black/10 bg-card p-8 text-center text-sm text-muted-foreground dark:border-white/12">
        Belum ada data untuk kategori ini.
      </p>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <Reveal key={item.slug} delay={Math.min(i, 7) * 60} className="h-full">
          <FasilitasCard item={item} />
        </Reveal>
      ))}
    </div>
  )
}