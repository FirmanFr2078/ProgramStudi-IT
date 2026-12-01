import { Reveal } from "@/components/landing/reveal";
import type { VisiMisi as VisiMisiType } from "@/lan-types";

/**
 * Visi & Misi, dua kolom (0.8fr/1.2fr) dipisah garis vertikal di desktop.
 * Nggak ada teks bold di section ini (visi, nomor urut misi, semuanya
 * bobot normal — cuma warna & ukuran yang bedain level pentingnya, bukan
 * ketebalan).
 */
export function VisiMisi({ data }: { data: VisiMisiType }) {
  return (
    <section
      id="visi-misi"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16"
    >
      <div className="grid gap-10 border-y border-border py-8 sm:py-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <Reveal className="flex flex-col justify-center gap-4">
          <span className="text-sm font-medium text-primary">Visi</span>
          <p className="indent-8 max-w-xl text-justify font-heading text-xl leading-snug font-normal sm:text-2xl">
            {data.visi}
          </p>
        </Reveal>

        <Reveal
          delay={100}
          className="flex flex-col gap-4 md:border-l md:border-border md:pl-10"
        >
          <span className="text-sm font-medium text-primary">Misi</span>
          <ol className="flex flex-col divide-y divide-border">
            {data.misi.map((m, i) => (
              <li
                key={i}
                className="flex gap-4 py-3 text-justify text-sm text-muted-foreground sm:text-base"
              >
                <span className="font-mono text-xs text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{m}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
