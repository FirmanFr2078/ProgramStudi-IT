/**
 * Satu-satunya tempat ukuran teks judul halaman landing didefinisikan.
 * Ubah di sini, semua halaman yang memakainya ikut berubah.
 *
 *   h1    judul halaman (di banner, dan di halaman detail)
 *   h2    judul section di dalam halaman
 *   h3    judul item (kartu, baris, posisi)
 *   lead  deskripsi di bawah judul halaman
 *   body  deskripsi di bawah judul section
 */
export const typography = {
  h1: "font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl",
  h2: "font-heading text-xl font-bold text-balance sm:text-2xl",
  h3: "font-heading text-base font-semibold",
  lead: "text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg",
  body: "text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base",
} as const