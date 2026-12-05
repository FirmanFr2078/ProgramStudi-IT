import {
  HandshakeIcon,
  GraduationCapIcon,
  NetworkIcon,
  GlobeIcon,
  SparklesIcon,
  CircleIcon,
} from "lucide-react"
import { cn } from "cn"

const SUDUT_EMAS = 137.50776405003785 // derajat -- "golden angle", dipakai alam buat sebar biji bunga matahari

/** Campuran ikon kerja sama & akademik (handshake, graduation cap, network,
 *  globe) diselingi 2 ikon netral (sparkles, circle) buat tekstur. Tiap jenis
 *  ikon dikasih 1 warna TETAP dari token tema proyek (primary/lavender/
 *  chart-4/lime), konsisten sama badge kategori & ikut light/dark mode. */
const IKON = [
  { Ikon: HandshakeIcon, warna: "text-primary" },
  { Ikon: GraduationCapIcon, warna: "text-lavender" },
  { Ikon: NetworkIcon, warna: "text-chart-4" },
  { Ikon: GlobeIcon, warna: "text-lime" },
  { Ikon: SparklesIcon, warna: "text-foreground" },
  { Ikon: CircleIcon, warna: "text-foreground" },
] as const

/**
 * Latar dekoratif berisi beberapa ikon lucide yang disebar lewat rumus
 * sunflower spiral: posisi dihitung MURNI dari nomor urut (i) lewat sudut
 * emas -- BUKAN Math.random, jadi tidak ada risiko hydration mismatch.
 *
 * Radius maksimum DIKEMBALIKAN ke 44 (sempat dikecilkan ke 32 di revisi
 * sebelumnya, tapi itu bikin partikel ngumpul ke tengah -- dikembalikan
 * supaya nyebar penuh ke seluruh area kayak awalnya). Supaya tetap ga
 * jarang/jauh-jauhan walau nyebar luas, `count` default dinaikkan jadi 20
 * (dari 14 semula) -- areanya sama luas, tapi titiknya lebih banyak/padat.
 * Ukuran ikon dikembalikan ke 10-24px (sempat dikecilkan ke 8-20px buat
 * nyesuain radius kecil kemarin, sekarang gak perlu lagi).
 */
export function CardParticles({
  seed = 0,
  count = 20,
  className,
}: {
  /** Beda-bedakan tiap kartu (mis. index kartu di grid) biar polanya tidak identik satu sama lain. */
  seed?: number
  count?: number
  className?: string
}) {
  const titik = Array.from({ length: count }, (_, i) => {
    const n = i + seed * 3
    const rad = ((n * SUDUT_EMAS) * Math.PI) / 180
    const radius = Math.sqrt((n % count) / count) // 0..1 -- makin besar n, makin jauh dari pusat

    return {
      left: Number((50 + radius * 44 * Math.cos(rad)).toFixed(2)),
      top: Number((50 + radius * 44 * Math.sin(rad)).toFixed(2)),
      ukuran: 10 + ((n * 7) % 14), // 10..24px
      opasitas: Number((0.12 + 0.22 * (1 - radius)).toFixed(3)),
      putar: (n * 47) % 360,
      durasi: 5 + (n % 5), // 5..9 detik
      delay: Number((((n * 0.37) % 1) * -9).toFixed(2)),
      ...IKON[n % IKON.length],
    }
  })

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {titik.map((t, i) => (
        <t.Ikon
          key={i}
          className={cn(
            "absolute animate-[partikel-melayang_var(--durasi)_ease-in-out_infinite]",
            t.warna
          )}
          style={{
            left: `${t.left}%`,
            top: `${t.top}%`,
            width: t.ukuran,
            height: t.ukuran,
            opacity: t.opasitas,
            transform: `rotate(${t.putar}deg)`,
            ["--durasi" as string]: `${t.durasi}s`,
            animationDelay: `${t.delay}s`,
          }}
        />
      ))}
    </div>
  )
}