"use client";

import { useState } from "react";

import { KodeUnduhTable } from "@/components/dashboard/kerja-sama/kode/kode-unduh-table";
import type { NaskahAdmin } from "@/types";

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
        dari naskah yang dimilikinya -- tidak perlu diisi manual.
      </>
    ),
  },
  {
    judul: "Buat naskah untuk mitra itu",
    isi: (
      <>
        Naskah punya jenjang: <b className="font-semibold text-foreground">LoI → MoU → PKS → IA</b>
        . IA dan Addendum wajib menunjuk naskah induk; jenis lain opsional. Isi tanggal mulai dan
        berakhir -- kosongkan tanggal berakhir kalau naskah tidak dibatasi waktu.
      </>
    ),
  },
  {
    judul: "Unggah berkas naskah",
    isi: (
      <>
        Buka halaman edit naskah yang sudah tersimpan, unggah PDF naskahnya (jenis
        &quot;Naskah&quot;), lalu centang{" "}
        <b className="font-semibold text-foreground">jadikan utama</b> kalau itu versi final yang
        boleh diunduh mitra. Berkas lain (Addendum, laporan, dsb.) bisa menyusul kapan saja.
      </>
    ),
  },
  {
    judul: "Buat kode unduh langsung dari kartu naskah",
    isi: (
      <>
        Begitu ada berkas utama, ikon kunci muncul di kartu naskah pada halaman Naskah -- tidak
        perlu buka form edit. Kode lengkap hanya tampil sekali saat dibuat, jadi salin sebelum
        ditutup. Riwayat semua kode ada di tab &quot;Kode&quot; di bawah ini.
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
  "Admin membuat kode lewat kartu naskah (ikon kunci) untuk satu peminta",
  "Kode diberikan ke mitra secara personal (bukan diposting publik)",
  "Mitra membuka halaman profilnya sendiri di landing, lalu memasukkan kode",
  "Kode bisa dipakai berulang selama 10 menit sejak pertama diunduh, lalu otomatis hangus",
];

export function OverviewTabs({ naskahList }: { naskahList: NaskahAdmin[] }) {
  const [tab, setTab] = useState<"tata-kelola" | "kode">("tata-kelola");

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border bg-card p-1">
        <button
          type="button"
          onClick={() => setTab("tata-kelola")}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            tab === "tata-kelola" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Tata Kelola
        </button>
        <button
          type="button"
          onClick={() => setTab("kode")}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            tab === "kode" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Kode
        </button>
      </div>

      {tab === "tata-kelola" ? (
        <section className="space-y-5 rounded-2xl border bg-card p-6">
          <h2 className="font-heading text-base font-semibold">Urutan mengisi data</h2>

          <ol className="relative flex flex-col gap-6 pl-9">
            {LANGKAH.map((langkah, index) => (
              <li key={langkah.judul} className="relative">
                {index < LANGKAH.length - 1 && (
                  <span aria-hidden className="absolute top-7 -left-5.5 h-[calc(100%+0.5rem)] w-px bg-border" />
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
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Admin bisa menutup akses kapan saja sebelum dipakai, misalnya kalau salah kirim.
            </p>
          </div>
        </section>
      ) : (
        <KodeUnduhTable naskahList={naskahList} />
      )}
    </div>
  );
}