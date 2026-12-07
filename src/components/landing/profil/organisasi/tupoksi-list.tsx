import { childrenOf } from "@/lib/struktur-tree"
import { Reveal } from "@/components/landing/reveal"
import { SectionHeading } from "@/components/landing/section-heading"
import type { StrukturPosisiPublic } from "@/types"

/** Urutan sesuai susunan di bagan: atasan dulu, lalu bawahannya baris demi baris, kiri ke kanan. */
function sortByHierarchy(posisi: StrukturPosisiPublic[]): StrukturPosisiPublic[] {
  const result: StrukturPosisiPublic[] = []

  function visit(parentId: string | null) {
    for (const item of childrenOf(posisi, parentId)) {
      result.push(item)
      visit(item.id)
    }
  }

  visit(null)
  return result
}

export function TupoksiList({ posisi }: { posisi: StrukturPosisiPublic[] }) {
  const ordered = sortByHierarchy(posisi)

  return (
    <section className="mx-auto max-w-6xl border-t border-border px-4 py-12 sm:px-6 md:py-16">
      <Reveal>
        <SectionHeading
          title="Peran dan tanggung jawab"
          description="Rincian berikut menjelaskan tanggung jawab tiap posisi dalam pengelolaan kegiatan akademik dan administrasi program studi."
        />
      </Reveal>

      <div className="mt-10 md:mt-12">
        {ordered.map((item, index) => {
          const namaTampil = item.dosenNama ?? item.nama

          return (
            <Reveal key={item.id} delay={index * 60}>
              <article className="grid gap-5 border-t border-border py-6 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
                <div>
                  <p className="font-mono text-xs font-bold text-primary">{String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 font-heading font-semibold text-foreground">{item.jabatan}</h3>
                  {namaTampil && <p className="mt-1 text-sm text-muted-foreground">{namaTampil}</p>}
                </div>
                {item.tupoksi.length > 0 ? (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-border">
                    {item.tupoksi.map((task) => (
                      <li key={task.id}>{task.isi}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">Belum ada poin tupoksi.</p>
                )}
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}