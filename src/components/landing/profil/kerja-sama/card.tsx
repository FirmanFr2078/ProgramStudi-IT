"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRightIcon,
  Building2Icon,
  CheckCircle2Icon,
  Clock3Icon,
  GraduationCapIcon,
  LandmarkIcon,
  MapPinIcon,
  MegaphoneIcon,
  Users2Icon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";

import type { Mitra, KategoriMitra } from "@/lan-types";
import { CardParticles } from "@/components/landing/profil/kerja-sama/particles";

/** Cover default kalau mitra tidak punya cover dari dashboard. Gambar polos,
 *  jadi aman di-crop ke tengah (object-center). */
const DEFAULT_BANNER = "/banner/kerjasama.jpg";

/** Desain badge kategori: satu desain seragam untuk semua kategori (TIDAK
 *  dibedakan warna), gaya "chip" ikut Desain B (border + latar blur + icon),
 *  tapi dibikin netral & konsisten sama avatar (pakai token bg-card, bukan
 *  warna per kategori). Icon tetap beda per kategori -- cuma bantu kenali
 *  cepat, bukan sebagai kode warna.
 *
 *  PENTING: key di sini HARUS sama persis (termasuk kata sambung "dan")
 *  dengan union `KategoriMitra` di @/lan-types -- beda dikit aja bikin
 *  lookup-nya gagal dan komponennya crash. */
const LENCANA: Record<KategoriMitra, { Icon: LucideIcon }> = {
  "Dunia Usaha dan Industri": { Icon: Building2Icon },
  "Perguruan Tinggi": { Icon: GraduationCapIcon },
  "Pemerintah dan Instansi": { Icon: LandmarkIcon },
  "Organisasi Profesi": { Icon: Users2Icon },
  "Media dan Komunitas": { Icon: MegaphoneIcon },
};

/** Fallback kalau kategorinya gak ketemu di LENCANA (mis. label kategori
 *  baru belum didaftarkan di sini) -- biar gak crash, cuma ikonnya generik. */
const LENCANA_FALLBACK: { Icon: LucideIcon } = { Icon: Building2Icon };

function getInitials(nama: string) {
  return nama
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0])
    .join("")
    .toUpperCase();
}

function formatTanggal(tanggal: string) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

export function MitraCard({
  mitra,
  index = 0,
  onDetail,
}: {
  mitra: Mitra;
  index?: number;
  onDetail: (mitra: Mitra) => void;
}) {
  const tampil = mitra.lingkup.slice(0, 3);
  const sisa = Math.max(0, mitra.lingkup.length - tampil.length);

  const [coverGagal, setCoverGagal] = useState(false);

  const coverMitra = mitra.banner?.trim();
  const punyaCoverMitra = Boolean(coverMitra) && !coverGagal;
  const gambar = punyaCoverMitra ? coverMitra! : DEFAULT_BANNER;

  function handleErrorGambar() {
    setCoverGagal(true);
  }

  const lencanaKategori = LENCANA[mitra.kategori] ?? LENCANA_FALLBACK;
  const sudahBerakhir = Boolean(mitra.berakhir);
  const StatusIcon = sudahBerakhir ? Clock3Icon : CheckCircle2Icon;
  const lokasi = mitra.lokasi?.trim();

  return (
    <button
      type="button"
      onClick={() => onDetail(mitra)}
      aria-label={`Lihat detail kerja sama ${mitra.nama}`}
      className={cn(
        "group relative isolate flex min-h-0 w-full flex-col",
        "overflow-hidden rounded-xl border border-black/10",
        "bg-card text-left text-foreground",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg",
        "dark:border-white/12",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-primary focus-visible:ring-offset-2",
      )}
    >
      {/* FOTO BANNER */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden bg-muted">
        <Image
          src={gambar}
          alt={mitra.nama}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          onError={handleErrorGambar}
          className={cn(
            "object-cover brightness-[0.8]",
            punyaCoverMitra ? "object-top" : "object-center",
          )}
        />

        <span className="absolute inset-0 bg-black/10" aria-hidden="true" />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent from-35% to-card to-100%"
        />
      </span>

      {/* HERO */}
      <span className="relative block h-28 w-full shrink-0">
        <span className="absolute top-3 left-3 z-10 flex size-9 items-center justify-center rounded-full bg-card font-heading text-xs font-bold text-foreground shadow ring-2 ring-card">
          {getInitials(mitra.nama)}
        </span>

        <span
          className={cn(
            "absolute top-3 right-3 z-10",
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1",
            "border-black/10 bg-card/90 text-foreground shadow-sm backdrop-blur-sm",
            "dark:border-white/15",
            "text-[0.65rem] font-semibold tracking-wide",
          )}
        >
          <lencanaKategori.Icon className="size-3" aria-hidden="true" />
          {mitra.kategori}
        </span>
      </span>

      {/* BODY */}
      <span className="relative flex flex-1 flex-col gap-3 p-5 pt-3">
        <CardParticles
          seed={index}
          className="pointer-events-none absolute inset-0 text-foreground"
        />

        <span className="relative flex min-w-0 flex-col gap-1">
          <span className="line-clamp-1 font-heading text-sm leading-snug font-bold text-foreground sm:text-base">
            {mitra.nama}
          </span>

          <span className="line-clamp-2 min-h-9 text-xs leading-relaxed text-muted-foreground">
            {mitra.ringkasan}
          </span>
        </span>

        <span className="relative flex flex-wrap gap-1.5">
          {tampil.map((item) => (
            <span
              key={item}
              className="max-w-28 truncate rounded-full bg-accent px-2 py-0.5 text-[0.7rem] text-muted-foreground"
              title={item}
            >
              {item}
            </span>
          ))}

          {sisa > 0 && (
            <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[0.7rem] text-muted-foreground">
              +{sisa} lainnya
            </span>
          )}
        </span>

        {/* FOOTER -- status, "Sejak...", dan lokasi sekarang SATU BARIS lurus
            ke kanan (bukan 2 baris lagi). Supaya tetap muat di card sempit:
            status & tanggal dibikin shrink-0 (teksnya pendek & format tetap),
            dan yang dikasih truncate cuma teks LOKASI di paling ujung (karena
            itu yang paling mungkin panjang) -- jadi kalau kepanjangan, yang
            kepotong "..." cuma nama lokasinya, bukan seluruh baris lompat ke
            baris baru. */}
        <span className="relative mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-xs">
            <span
              className={cn(
                "flex shrink-0 items-center gap-1.5",
                sudahBerakhir ? "text-muted-foreground" : "text-primary",
              )}
            >
              <StatusIcon className="size-3.5" aria-hidden="true" />
              {sudahBerakhir ? "Berakhir" : "Masih berlaku"}
            </span>

            <span aria-hidden="true" className="h-3 w-px shrink-0 bg-black/10 dark:bg-white/15" />

            <span className="shrink-0 text-muted-foreground">
              Sejak {formatTanggal(mitra.mulai)}
            </span>

            {lokasi && (
              <>
                <span aria-hidden="true" className="h-3 w-px shrink-0 bg-black/10 dark:bg-white/15" />
                <MapPinIcon className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 truncate text-muted-foreground">{lokasi}</span>
              </>
            )}
          </span>

          <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-colors group-hover:text-foreground">
            Lihat detail
            <ArrowUpRightIcon
              className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </span>
      </span>
    </button>
  );
}