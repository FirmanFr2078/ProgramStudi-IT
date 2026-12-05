export type KategoriMitra =
  | "Dunia Usaha dan Industri"
  | "Perguruan Tinggi"
  | "Pemerintah dan Instansi"
  | "Organisasi Profesi"
  | "Media dan Komunitas"

export type Mitra = {
  slug: string
  nama: string
  kategori: KategoriMitra
  ringkasan: string // satu kalimat, tampil di kartu
  lingkup: string[] // tag ringkas: "Magang", "Riset Bersama", dst
  deskripsi: string[] // paragraf lengkap, tampil di detail
  mulai: string // ISO date
  berakhir?: string // ISO date, kosong = masih berjalan
  pic?: string // kontak/penanggung jawab
  banner?: string // URL gambar banner kartu
  lokasi?: string // kota + wilayah, mis. "Kota Medan, Indonesia" -- opsional, kosong = baris lokasi di kartu disembunyikan
}