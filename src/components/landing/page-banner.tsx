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
 * Latar banner. Dua lapis foto:
 *   1. `public/banner/{kategori}/{halaman}.jpg`  foto khusus halaman ini
 *   2. `public/banner/default.jpg`               foto umum
 * Foto halaman menimpa foto umum. Lapis yang berkasnya tidak ada tidak digambar
 * sama sekali: tidak ada ikon gambar rusak, tidak ada teks. Kalau dua-duanya tidak
 * ada, yang tampil hanya warna latar halaman.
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
      {/* peredam: makin besar angkanya (/60), makin gelap fotonya */}
      <div className="absolute inset-0 bg-background/60" />
      {/* bayangan tipis di atas supaya header melayang tetap terbaca */}
      <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/70 to-transparent" />
      {/* memudar ke warna halaman di bagian bawah: inilah transisi tanpa garis */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-background" />
    </div>
  )
}