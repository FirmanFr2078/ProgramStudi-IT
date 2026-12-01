import type { CSSProperties } from "react"
import {
  LandmarkIcon,
  BookOpenIcon,
  GraduationCapIcon,
  SparklesIcon,
  RocketIcon,
} from "lucide-react"
import { cn } from "cn"

import { Reveal } from "@/components/landing/reveal"
import { SectionHeading } from "@/components/landing/section-heading"

// Dekorasi timeline, bukan penanda makna per paragraf — diputar ulang
// (modulo) kalau paragraf sejarahnya lebih banyak dari daftar ini.
const icons = [LandmarkIcon, BookOpenIcon, GraduationCapIcon, SparklesIcon, RocketIcon]

/**
 * Sejarah program studi — pola "Media Object" zig-zag: baris ganjil teks
 * lalu ikon, baris genap ikon lalu teks (flex-row-reverse selang-seling).
 * Ikonnya besar & pudar (text-primary/15), ditarik numpuk ke tepi paragraf
 * pakai margin negatif lalu didudukin di belakang teks (-z-10) — kesannya
 * watermark yang mengintip dari balik tulisan, bukan ikon rapi di kotak.
 * `.sway` bikin dia goyang pelan terus-menerus (lihat globals.css).
 */
export function Sejarah({ items }: { items: string[] }) {
  if (items.length === 0) return null

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 md:py-16">
      <Reveal>
        <span className="mb-2 inline-block text-sm font-medium text-primary">Sejarah</span>
        <SectionHeading title="Perjalanan kami" />
      </Reveal>

      <div className="mt-10 flex flex-col gap-10 sm:gap-6">
        {items.map((paragraf, i) => {
          const Icon = icons[i % icons.length]
          const terbalik = i % 2 === 1

          return (
            <Reveal
              key={i}
              delay={i * 80}
              className={cn("flex items-center", terbalik && "flex-row-reverse")}
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  "sway relative -z-10 size-20 shrink-0 text-primary/15 sm:size-28",
                  terbalik ? "-ml-6 sm:-ml-10" : "-mr-6 sm:-mr-10"
                )}
                style={{ "--delay": `${i * 0.4}s` } as CSSProperties}
              />
              <p className="indent-8 text-justify text-sm leading-relaxed text-muted-foreground sm:text-base">
                {paragraf}
              </p>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}