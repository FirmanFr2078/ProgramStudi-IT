"use client"

import { usePathname } from "next/navigation"

// Foto banner diletakkan di folder `public/banner/`.
const BANNER_DIR = "/banner"
const BANNER_EXT = "jpg"

/**
 * Nama berkas dari alamat halaman, maksimal 2 segmen supaya halaman detail
 * ikut memakai banner halaman induknya:
 *   /profil/struktur-organisasi          -> "profil/struktur-organisasi"
 *   /informasi/kabar/judul-berita        -> "informasi/kabar"
 */
function bannerKey(pathname: string) {
  return pathname.split("/").filter(Boolean).slice(0, 2).join("/")
}

/**
 * Latar banner. Lapisannya dari belakang ke depan:
 *   1. Foto         `public/banner/{kategori}/{halaman}.jpg`, fallback `default.jpg`
 *   2. Glow + vignette radial  tengah lebih terang + ada semburat warna
 *      (basis teknik sama kayak util `.bg-board-glow`), pinggir digelapin —
 *      bukan dim rata kayak sebelumnya, biar fotonya "napas" di tengah
 *   3. Bayangan tipis atas   biar header melayang tetap terbaca
 *   4. Fade ke warna halaman di bawah  transisi tanpa garis ke konten
 */
export function PageBanner() {
  const pathname = usePathname()
  const key = bannerKey(pathname)

  const layers = [
    key ? `url("${encodeURI(`${BANNER_DIR}/${key}.${BANNER_EXT}`)}")` : null,
    `url("${BANNER_DIR}/default.${BANNER_EXT}")`,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {/* foto */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: layers }}
      />
      {/* glow + vignette: tengah terang & berwarna, pinggir gelap, semua radial & smooth */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 60% at 50% 42%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 68%),
            radial-gradient(ellipse 85% 70% at 50% 45%, color-mix(in oklab, var(--background) 30%, transparent), color-mix(in oklab, var(--background) 82%, transparent))
          `,
        }}
      />
      {/* bayangan tipis di atas supaya header melayang tetap terbaca */}
      <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/70 to-transparent" />
      {/* memudar ke warna halaman di bagian bawah: inilah transisi tanpa garis */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-background" />
    </div>
  )
}