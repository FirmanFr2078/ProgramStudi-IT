
"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowUpRightIcon } from "lucide-react"
import { cn } from "cn"

import type { Mitra } from "@/lan-types"
import { siteConfig } from "@/config/site"
import { CardParticles } from "@/components/landing/profil/kerja-sama/particles"

const DEFAULT_BANNER = "/banner/kerjasama.jpg"

function getInitials(nama: string) {
  return nama
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0])
    .join("")
    .toUpperCase()
}

function formatTanggal(tanggal: string) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  })
}

export function MitraCard({
  mitra,
  index = 0,
  onDetail,
}: {
  mitra: Mitra
  index?: number
  onDetail: (mitra: Mitra) => void
}) {
  const tampil = mitra.lingkup.slice(0, 3)
  const sisa = Math.max(0, mitra.lingkup.length - tampil.length)

  // Fallback: banner mitra -> default situs -> banner cadangan.
  const sumberGambar = Array.from(
    new Set(
      [
        mitra.banner?.trim(),
        siteConfig.defaultCardBanner?.trim(),
        DEFAULT_BANNER,
      ].filter((src): src is string => Boolean(src))
    )
  )

  const [indeksGambar, setIndeksGambar] = useState(0)
  const [gambarGagal, setGambarGagal] = useState(false)

  const gambar = sumberGambar[indeksGambar]

  function handleErrorGambar() {
    if (indeksGambar < sumberGambar.length - 1) {
      setIndeksGambar((prev) => prev + 1)
    } else {
      setGambarGagal(true)
    }
  }

  const sudahBerakhir = Boolean(mitra.berakhir)

  return (
    <button
      type="button"
      onClick={() => onDetail(mitra)}
      aria-label={`Lihat detail kerja sama ${mitra.nama}`}
      className={cn(
        "group relative isolate flex min-h-0 w-full flex-col",
        "overflow-hidden rounded-xl border border-black/10",
        "bg-card text-left text-foreground",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg",
        "dark:border-white/12",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-primary focus-visible:ring-offset-2"
      )}
    >
      {/* BANNER */}
      <span className="relative block h-28 w-full shrink-0 bg-muted">
        {!gambarGagal && gambar && (
          <Image
            src={gambar}
            alt={mitra.nama}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            onError={handleErrorGambar}
            className="object-cover object-center brightness-[0.8]"
          />
        )}

        {/* Penggelapan banner */}
        <span
          className="absolute inset-0 bg-black/10"
          aria-hidden="true"
        />

        {/* Avatar - posisi dan desain Desain A */}
        <span className="absolute top-3 left-3 z-10 flex size-9 items-center justify-center rounded-full bg-card font-heading text-xs font-bold text-foreground shadow ring-2 ring-card">
          {getInitials(mitra.nama)}
        </span>

        {/* Badge kategori - posisi dan desain Desain A */}
        <span
          className={cn(
            "absolute top-3 right-3 z-10",
            "rounded-full px-2.5 py-1",
            "text-[0.65rem] font-semibold tracking-wide uppercase",
            "bg-primary/15 text-primary"
          )}
        >
          {mitra.kategori}
        </span>
      </span>

      {/* TRANSISI BANNER KE BODY - teknik gradient Desain B */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-[1]",
          "h-44",
          "bg-linear-to-b",
          "from-transparent via-card/65 to-card"
        )}
      />

      {/* BODY */}
      <span className="relative z-[2] flex flex-1 flex-col gap-4 p-5">
        {/* Partikel dekoratif */}
        <CardParticles
          seed={index}
          className="pointer-events-none absolute inset-0 text-foreground"
        />

        {/* IDENTITAS MITRA */}
        <span className="relative flex min-w-0 flex-col gap-1">
          <span className="line-clamp-2 font-heading text-sm leading-snug font-bold text-foreground sm:text-base">
            {mitra.nama}
          </span>

          <span className="line-clamp-2 min-h-9 text-xs leading-relaxed text-muted-foreground">
            {mitra.ringkasan}
          </span>
        </span>

        {/* LINGKUP KERJA SAMA */}
        <span className="relative flex flex-wrap gap-1.5">
          {tampil.map((item) => (
            <span
              key={item}
              className="rounded-full bg-accent px-2 py-0.5 text-[0.7rem] text-muted-foreground"
            >
              {item}
            </span>
          ))}

          {sisa > 0 && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-[0.7rem] text-muted-foreground">
              +{sisa}
            </span>
          )}
        </span>

        {/* FOOTER */}
        <span className="relative mt-auto flex items-center justify-between gap-2 pt-2">
          {/* Status dan tanggal */}
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={cn(
                  "size-2 rounded-full",
                  sudahBerakhir
                    ? "bg-muted-foreground/40"
                    : "bg-primary"
                )}
                aria-hidden="true"
              />

              {sudahBerakhir ? "Berakhir" : "Masih berjalan"}
            </span>

            <span className="truncate text-[10px] text-muted-foreground">
              Sejak {formatTanggal(mitra.mulai)}
            </span>
          </span>

          {/* Detail */}
          <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-colors group-hover:text-foreground">
            Lihat detail

            <ArrowUpRightIcon
              className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </span>
      </span>
    </button>
  )
}
