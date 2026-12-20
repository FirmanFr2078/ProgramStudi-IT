import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, SparkleIcon } from "lucide-react";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/landing/reveal";
import { siteConfig } from "@/config/site";

const title = "Teknik Informatika";

// ---------------------------------------------------------------------------
// Latar hero — file fisiknya taruh di public/akademic.jpg (langsung di root
// folder public, TANPA subfolder). focalPoint nentuin bagian gambar mana yang
// "dijaga" pas layar sempit meng-crop sisi kiri-kanan. Geser nilainya lalu cek
// lewat DevTools responsive mode (Ctrl+Shift+M) di lebar 375px, 768px, 1440px.
// ---------------------------------------------------------------------------
const HERO_BG = {
  src: "/akademic.jpg",
  focalPoint: "58% 46%",
};

// Label pojok — pengganti ikon-badge kemarin. Teks polos, bukan ikon dalam
// kotak, niru prinsip layout referensi (BUILD/INNOVATE/GROW) tapi pakai
// warna brand sendiri (lime/lavender), bukan hitam-putih sama persis.
const cornerLabelTopLeft = ["SISTEM", "JARINGAN", "DATA"];
const cornerLabelBottomRight = "GENERASI DIGITAL";

export function Hero() {
  return (
    // -mt-14 (-56px) menarik section ini naik PERSIS setinggi box Header
    // (h-14 di header.tsx), supaya Hero mulai dari y=0 halaman — sejajar
    // sama Header, bukan di bawahnya. Efeknya: foto keliatan "nembus" ke
    // belakang Header (Header tetap di atas karena z-40 vs Hero yang auto).
    //
    // pt-36 sm:pt-40 di bawah ini GANTI peran mt-6/mt-8 yang dulu kasih
    // jarak ke Header — sekarang jaraknya harus "dari dalam" section karena
    // section-nya sendiri udah nembus ke atas. Hitungannya: tinggi Header
    // (56px) + jarak napas lama (96px/112px) ≈ 152px/168px → dibulatkan ke
    // token Tailwind terdekat (pt-36=144px, pt-40=160px). Kalau kerasa
    // kependekan/kepanjangan pas dites, ini angka yang diubah.
    //
    // min-h pakai min(100svh, 56rem) — BUKAN cuma 100svh polos. 56rem
    // (896px) itu "batas atas": kalau viewport asli LEBIH PENDEK dari itu
    // (laptop umum), hero isi penuh layar seperti biasa. Begitu zoom
    // di-keluarkan (atau monitor sangat tinggi), svh membengkak tapi hero
    // BERHENTI di 896px — sisa ruang otomatis nampilin section berikutnya,
    // bukan maksa hero ikut membengkak selamanya.
    <section className="scanlines relative isolate mx-auto -mt-14 flex min-h-[min(100svh,56rem)] max-w-7xl flex-col items-center justify-center overflow-hidden px-4 pt-36 pb-16 sm:px-6 sm:pt-40 sm:pb-20">
      {/* foto latar — full opacity, tidak ada scrim global */}
      <Image
        src={HERO_BG.src}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-30 object-cover"
        style={{ objectPosition: HERO_BG.focalPoint }}
      />

      {/* siku sudut, tanda ×, bilah loading — dipertahankan, tipis & kecil */}
      <span aria-hidden className="absolute top-4 left-4 size-5 border-t-2 border-l-2 border-white/40" />
      <span aria-hidden className="absolute top-4 right-4 size-5 border-t-2 border-r-2 border-white/40" />
      <span aria-hidden className="absolute bottom-4 left-4 size-5 border-b-2 border-l-2 border-white/40" />
      <span aria-hidden className="absolute right-4 bottom-4 size-5 border-r-2 border-b-2 border-white/40" />
      <div
        aria-hidden
        className="absolute top-5 right-14 hidden flex-col font-mono text-[10px] leading-4 text-white/60 sm:flex"
      >
        <span>×</span>
        <span>×</span>
        <span>×</span>
      </div>
      <div
        aria-hidden
        className="absolute bottom-6 left-12 hidden flex-col gap-1.5 font-mono text-[10px] tracking-widest text-white/60 sm:flex"
      >
        <span>LOADING...</span>
        <span className="block h-2.5 w-28 border border-white/30 p-px">
          <span className="loadbar block h-full bg-white/80" />
        </span>
      </div>

      {/* label pojok — teks polos, pengganti ikon-badge. Diposisikan jauh
          dari blok teks tengah, nggak numpuk detail foto yang padat. */}
      <div
        aria-hidden
        className="absolute top-20 left-6 hidden flex-col gap-0.5 font-mono text-[10px] tracking-[0.25em] text-lavender/80 uppercase lg:flex"
      >
        {cornerLabelTopLeft.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </div>
      <div
        aria-hidden
        className="absolute right-6 bottom-20 hidden font-mono text-[10px] tracking-[0.25em] text-lime/80 uppercase lg:block"
      >
        {cornerLabelBottomRight}
      </div>

      {/* isi — nggak ada lagi panel kaca pembungkus, teks langsung di atas
          foto. Glow kecil di bawah (bukan global) yang jaga keterbacaan. */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-[2.2vh] px-4 text-center">
        {/* glow lokal — cuma seukuran blok teks + sedikit lebih besar
            (-inset-x-16 -inset-y-10), bukan nutupin seluruh hero. Ini yang
            jadi "transisi pas kena teks" sementara sisa foto full opacity. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-16 -inset-y-10 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 65% at 50% 50%, rgba(5,8,12,0.55) 0%, rgba(5,8,12,0.28) 55%, transparent 80%)",
          }}
        />

        <Reveal>
          <Link
            href="/informasi/kabar"
            className="group inline-flex max-w-[90vw] items-center gap-2 rounded-full border border-white/15 bg-black/30 py-1 pr-3 pl-1 text-[13px] text-white/80 backdrop-blur-sm transition-colors hover:border-lime/40 hover:text-white"
          >
            <span className="flex items-center gap-1 rounded-full bg-lime/10 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-lime uppercase">
              <SparkleIcon className="size-3" />
              Baru
            </span>
            <span className="truncate">Pengumuman terbaru dari program studi</span>
            <ArrowRightIcon className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Reveal>

        <Reveal delay={100} className="flex flex-col items-center gap-[1.3vh]">
          <p className="font-mono text-xs tracking-[0.2em] text-lavender uppercase">
            Program Studi
          </p>
          {/*
            clamp() ikut modular scale ~1.25 (Major Third): 40px (mobile) →
            80px (desktop) — dinaikkan dari revisi sebelumnya (32-60px)
            karena sekarang nggak ada lagi batas lebar panel kaca yang sempit,
            teks boleh lebih "pede"/besar meniru proporsi di referensi.
            font-sans + font-bold tetap override font-heading (Newsreader
            serif) yang jadi default global, cuma berlaku di hero ini.
          */}
          <h1
            data-text={title}
            className="glitch font-sans text-[clamp(2.5rem,1.2rem+5.2vw,5rem)] leading-[0.95] font-bold tracking-[0.01em] text-white uppercase"
          >
            {title}
          </h1>
          <p className="mt-[1vh] text-sm text-white/75 sm:text-base">
            {siteConfig.faculty}
            <span className="mx-2.5 text-lime">|</span>
            {siteConfig.university}
          </p>
        </Reveal>

        <Reveal delay={200}>
          <p className="border border-white/20 bg-black/25 px-4 py-2 font-mono text-[11px] tracking-[0.15em] text-white/85 uppercase backdrop-blur-sm">
            Belajar · Meneliti · <span className="text-lime">Berkarya</span>
          </p>
        </Reveal>

        <Reveal delay={300} className="mt-[0.6vh] flex flex-wrap justify-center gap-3">
          <Link
            href="/profil/profil-prodi"
            className={cn(
              buttonVariants({ size: "lg" }),
              "rounded-md px-6 text-sm",
            )}
          >
            Kenali Prodi
          </Link>
          <Link
            href="/informasi/pendaftaran"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-md border-white/25 bg-black/20 px-6 text-sm text-white backdrop-blur-sm hover:bg-white/10",
            )}
          >
            Info Pendaftaran
          </Link>
        </Reveal>
      </div>
    </section>
  );
}