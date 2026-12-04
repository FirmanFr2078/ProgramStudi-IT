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
 *
 * Opacity sengaja dibikin tipis (sesuai masukan: versi "kelihatan lebih jelas"
 * sebelumnya malah kurang enak) -- yang bikin tetap "hidup" walau samar adalah
 * animasi float+twinkle yang halus dan durasinya beda tiap partikel (biar ga
 * kelihatan "berdenyut bareng" yang malah norak).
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
      ukuran: 10 + ((n * 7) % 14), // 10..24px
      opasitas: Number((0.05 + 0.1 * (1 - radius)).toFixed(3)),
      putar: (n * 47) % 360,
      // Durasi & delay animasi beda-beda per partikel (deterministik dari n,
      // bukan Math.random -- alasan sama seperti di atas) biar gerakannya ga
      // keliatan serempak/robotik.
      durasi: 5 + (n % 5), // 5..9 detik
      delay: Number((((n * 0.37) % 1) * -9).toFixed(2)), // offset negatif -- mulai di tengah siklus, ga semua mulai bareng dari 0
      Ikon: IKON[n % IKON.length],
    }
  })

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {titik.map((t, i) => (
        <t.Ikon
          key={i}
          className="absolute animate-[partikel-melayang_var(--durasi)_ease-in-out_infinite] text-current"
          style={{
            left: `${t.left}%`,
            top: `${t.top}%`,
            width: t.ukuran,
            height: t.ukuran,
            opacity: t.opasitas,
            transform: `rotate(${t.putar}deg)`,
            // Variabel CSS kustom dibaca sama keyframe di bawah -- translate dasar
            // (-50%,-50%) dipertahankan di keyframe itu sendiri, bukan di style ini,
            // supaya animasi transform-nya nggak nimpa posisi tengahnya.
            ["--durasi" as string]: `${t.durasi}s`,
            animationDelay: `${t.delay}s`,
          }}
        />
      ))}
    </div>
  )
}