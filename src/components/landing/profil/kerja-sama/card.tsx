import { ArrowUpRightIcon } from "lucide-react"
import { cn } from "cn"

import type { Mitra, KategoriMitra } from "@/lan-types"
import { CardParticles } from "@/components/landing/profil/kerja-sama/particles"

/** Warna cuma dipakai di badge kategori -- bagian lain kartu sengaja netral. */
const LENCANA: Record<KategoriMitra, string> = {
  "Dunia Usaha & Industri": "bg-primary/15 text-primary",
  "Perguruan Tinggi": "bg-lavender/15 text-lavender",
  "Pemerintah & Instansi": "bg-warn/15 text-warn",
  "Organisasi Profesi": "bg-chart-4/15 text-chart-4",
  "Media & Komunitas": "bg-lime/15 text-lime",
}

export function MitraCard({
  mitra,
  index = 0,
  onDetail,
}: {
  mitra: Mitra
  /** Nomor urut kartu di grid -- dipakai supaya pola partikel tiap kartu tidak identik. */
  index?: number
  onDetail: (mitra: Mitra) => void
}) {
  const initials = mitra.nama
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()

  const tampil = mitra.lingkup.slice(0, 3)
  const sisa = mitra.lingkup.length - tampil.length

  return (
    <button
      type="button"
      onClick={() => onDetail(mitra)}
      className="group relative flex w-full flex-col gap-4 overflow-hidden rounded-xl border border-black/10 bg-card p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg dark:border-white/12"
    >
      {/* Partikel dekoratif netral -- cuma badge di bawah yang berwarna sesuai kategori */}
      <CardParticles seed={index} className="absolute inset-0 text-foreground" />

      <span className="relative flex items-start justify-between gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-xs font-bold text-foreground ring-1 ring-border">
          {initials}
        </span>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide uppercase",
            LENCANA[mitra.kategori]
          )}
        >
          {mitra.kategori}
        </span>
      </span>

      <span className="relative flex min-w-0 flex-col gap-1">
        <span className="font-heading text-sm leading-snug font-bold text-foreground sm:text-base">
          {mitra.nama}
        </span>
        <span className="text-xs text-muted-foreground">{mitra.ringkasan}</span>
      </span>

      <span className="relative flex flex-wrap gap-1.5">
        {tampil.map((l) => (
          <span key={l} className="rounded-full bg-accent px-2 py-0.5 text-[0.7rem] text-muted-foreground">
            {l}
          </span>
        ))}
        {sisa > 0 && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[0.7rem] text-muted-foreground">+{sisa}</span>
        )}
      </span>

      <span className="relative mt-auto flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className={cn("size-2 rounded-full", mitra.berakhir ? "bg-muted-foreground/40" : "bg-primary")}
            aria-hidden="true"
          />
          {mitra.berakhir ? "Berakhir" : "Masih berjalan"}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-medium text-primary transition-colors group-hover:text-foreground">
          Lihat detail
          <ArrowUpRightIcon
            className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </span>
    </button>
  )
}