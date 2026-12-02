import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  Building2Icon,
  CalendarIcon,
  FileTextIcon,
  ListTreeIcon,
} from "lucide-react";

import { requirePermissionPage } from "@/lib/auth";

export const metadata: Metadata = { title: "Kerja Sama" };

const TAUTAN = [
  {
    href: "/dashboard/kerja-sama/referensi",
    icon: ListTreeIcon,
    title: "Referensi",
    desc: "Kategori mitra & bentuk kerja sama",
  },
  {
    href: "/dashboard/kerja-sama/mitra",
    icon: Building2Icon,
    title: "Mitra",
    desc: "Institusi yang diajak kerja sama",
  },
  {
    href: "/dashboard/kerja-sama/naskah",
    icon: FileTextIcon,
    title: "Naskah",
    desc: "LoI, MoU, PKS, IA, Addendum",
  },
  {
    href: "/dashboard/kerja-sama/kegiatan",
    icon: CalendarIcon,
    title: "Kegiatan",
    desc: "Realisasi dari naskah yang berjalan",
  },
] as const;

const LANGKAH = [
  {
    judul: "Siapkan referensi",
    isi: (
      <>
        Buka <b className="font-semibold text-foreground">Referensi</b>, buat kategori mitra (mis.
        Perguruan Tinggi, Industri, Pemerintah) dan bentuk kerja sama per bidang (Pendidikan,
        Penelitian, Pengabdian Masyarakat, Pengembangan Kelembagaan). Tanpa ini, pilihan di form
        Mitra dan Naskah akan kosong.
      </>
    ),
  },
  {
    judul: "Daftarkan mitra",
    isi: (
      <>
        Tambah institusi yang diajak kerja sama: nama, kategori, tingkat (Internasional/Nasional/
        Lokal), logo, ringkasan, dan kontak. Status mitra (Aktif, Berakhir, dst.) dihitung otomatis
        dari naskah yang dimilikinya — tidak perlu diisi manual.
      </>
    ),
  },
  {
    judul: "Buat naskah untuk mitra itu",
    isi: (
      <>
        Naskah punya jenjang: <b className="font-semibold text-foreground">LoI → MoU → PKS → IA</b>
        . IA dan Addendum wajib menunjuk naskah induk; jenis lain opsional. Isi tanggal mulai dan
        berakhir — kosongkan tanggal berakhir kalau naskah tidak dibatasi waktu.
      </>
    ),
  },
  {
    judul: "Unggah berkas naskah",
    isi: (
      <>
        Buka halaman edit naskah yang sudah tersimpan, unggah PDF naskahnya (jenis “Naskah”), lalu
        centang <b className="font-semibold text-foreground">jadikan utama</b> kalau itu versi final
        yang boleh diunduh mitra. Berkas lain (Addendum, laporan, dsb.) bisa menyusul kapan saja.
      </>
    ),
  },
  {
    judul: "Buat kode unduh",
    isi: (
      <>
        Begitu ada berkas utama, bagian “Kode Unduh” muncul di halaman naskah. Isi nama peminta,
        lalu buat kode — kode lengkap hanya tampil sekali saat itu juga, jadi salin sebelum
        ditutup. Lihat detail alurnya di bawah.
      </>
    ),
  },
  {
    judul: "Catat kegiatan",
    isi: (
      <>
        Setelah kerja sama berjalan, catat realisasinya sebagai kegiatan yang terhubung ke
        naskahnya: uraian, manfaat, tanggal, dan jumlah peserta.
      </>
    ),
  },
];

const ALUR_KODE = [
  "Admin membuat kode untuk satu peminta",
  "Kode diberikan ke mitra secara personal (bukan diposting publik)",
  "Mitra membuka halaman profilnya sendiri di landing, lalu memasukkan kode",
  "Kode bisa dipakai berulang selama 10 menit sejak pertama diunduh, lalu otomatis hangus",
];

export default async function KerjaSamaPage() {
  await requirePermissionPage("kerja-sama:manage");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Kerja sama</h1>
        <p className="text-sm text-muted-foreground">
          Mitra, naskah, dan kegiatan kerja sama program studi — urutan pengisian ada di bawah.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* ===== Panduan alur kerja ===== */}
        <section className="space-y-5 rounded-2xl border bg-card p-6">
          <h2 className="font-heading text-base font-semibold">Urutan mengisi data</h2>

          <ol className="relative flex flex-col gap-6 pl-9">
            {LANGKAH.map((langkah, index) => (
              <li key={langkah.judul} className="relative">
                {index < LANGKAH.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-7 -left-5.5 h-[calc(100%+0.5rem)] w-px bg-border"
                  />
                )}
                <span className="absolute -left-9 flex size-7 items-center justify-center rounded-full bg-lime/15 text-sm font-semibold text-lime">
                  {index + 1}
                </span>
                <p className="font-heading text-sm font-semibold">{langkah.judul}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{langkah.isi}</p>
              </li>
            ))}
          </ol>

          <div className="rounded-xl border border-dashed p-4">
            <p className="font-heading text-sm font-semibold">Alur kode unduh, langkah demi langkah</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-0">
              {ALUR_KODE.map((teks, index) => (
                <div key={teks} className="flex flex-1 items-start gap-2 sm:flex-col sm:gap-2 sm:px-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <p className="text-xs leading-relaxed text-muted-foreground">{teks}</p>
                  {index < ALUR_KODE.length - 1 && (
                    <span
                      aria-hidden
                      className="hidden text-muted-foreground/40 sm:block sm:self-center"
                    >
                      <ArrowRightIcon className="size-4" />
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Admin bisa mencabut kode kapan saja sebelum dipakai, misalnya kalau salah kirim.
            </p>
          </div>
        </section>

        {/* ===== Navigasi submodul ===== */}
        <aside className="h-fit space-y-1 rounded-2xl border bg-card p-3">
          {TAUTAN.map(({ href, icon: Icon, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/60"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-lime/15 group-hover:text-lime">
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{title}</span>
                <span className="block truncate text-xs text-muted-foreground">{desc}</span>
              </span>
              <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground" />
            </Link>
          ))}
        </aside>
      </div>
    </div>
  );
}