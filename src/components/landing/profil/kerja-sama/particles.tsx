import { StarIcon, SparklesIcon, CircleIcon } from "lucide-react"
import { cn } from "cn"

const IKON = [StarIcon, SparklesIcon, CircleIcon] as const
const SUDUT_EMAS = 137.50776405003785 // derajat -- "golden angle", dipakai alam buat sebar biji bunga matahari

/**
 * Latar dekoratif berisi beberapa ikon lucide yang disebar lewat rumus
 * sunflower spiral (pola sebar biji bunga matahari): posisi dihitung MURNI
 * dari nomor urut (i) lewat sudut emas -- BUKAN Math.random. Jadi hasilnya
 * selalu identik antara render di server & di browser (tidak ada risiko
 * "hydration mismatch" React), tapi polanya tetap kelihatan acak alami
 * karena memang begitu cara kerja rumus sudut emas ini di alam.
 */
export function CardParticles({
  seed = 0,
  count = 14,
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

    // Dibulatkan ke presisi pendek & TETAP (bukan presisi penuh hasil Math.cos/sin)
    // -- kalau dibiarkan panjang, browser membulatkannya ulang pas di-parse dari
    // HTML, dan itu yang bikin React salah kira server & client beda (hydration
    // mismatch), padahal angkanya memang identik di kedua sisi.
    return {
      left: Number((50 + radius * 44 * Math.cos(rad)).toFixed(2)),
      top: Number((50 + radius * 44 * Math.sin(rad)).toFixed(2)),
      ukuran: 12 + ((n * 7) % 18), // bervariasi 12..30px
      opasitas: Number((0.1 + 0.18 * (1 - radius)).toFixed(3)), // dinaikkan -- biar lebih kelihatan
      putar: (n * 47) % 360,
      Ikon: IKON[n % IKON.length],
    }
  })

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {titik.map((t, i) => (
        <t.Ikon
          key={i}
          className="absolute text-current"
          style={{
            left: `${t.left}%`,
            top: `${t.top}%`,
            width: t.ukuran,
            height: t.ukuran,
            opacity: t.opasitas,
            transform: `translate(-50%, -50%) rotate(${t.putar}deg)`,
          }}
        />
      ))}
    </div>
  )
}