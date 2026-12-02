import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Reveal } from "@/components/landing/reveal"
import { getInitials } from "@/lib/initials"
import type { Sambutan as SambutanType } from "@/lan-types"

/**
 * Sambutan Kaprodi, gaya "biografi": blok identitas (foto, nama, jabatan)
 * di-float ke kiri & rata tengah, paragraf sambutan mengalir di sampingnya
 * — begitu tulisannya lebih panjang dari tinggi blok identitas, baris
 * berikutnya otomatis melebar penuh ke bawah (perilaku `float` CSS standar).
 * `capitalize` + `break-words` di nama supaya aman dari data mentah huruf
 * kecil dan dari gelar akademik yang panjang.
 */
export function Sambutan({ data }: { data: SambutanType }) {
  const belumAdaIsi = data.isi.length === 0

  return (
    <section className="mx-auto max-w-4xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24">
      <Reveal className="float-left mr-5 mb-3 flex w-28 flex-col items-center text-center sm:mr-8 sm:w-36">
        <Avatar className="size-16 sm:size-20">
          {data.foto && (
            <AvatarImage src={data.foto} alt={`Foto ${data.nama}`} className="object-top" />
          )}
          <AvatarFallback className="bg-accent font-heading text-xl font-bold text-primary">
            {getInitials(data.nama)}
          </AvatarFallback>
        </Avatar>
        <p className="mt-3 font-heading text-base leading-snug font-bold wrap-break-word capitalize">
          {data.nama}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{data.jabatan}</p>
      </Reveal>

      {belumAdaIsi ? (
        <p className="text-sm text-muted-foreground italic">Sambutan belum ditambahkan.</p>
      ) : (
        <Reveal delay={120} className="space-y-4">
          {data.isi.map((p, i) => (
            <p
              key={i}
              className="indent-8 text-justify text-sm leading-relaxed text-muted-foreground sm:text-base"
            >
              {p}
            </p>
          ))}
        </Reveal>
      )}
    </section>
  )
}