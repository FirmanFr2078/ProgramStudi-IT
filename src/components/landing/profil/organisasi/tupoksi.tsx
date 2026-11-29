import { Reveal } from "@/components/landing/reveal"
import { SectionHeading } from "@/components/landing/section-heading"
import type { OrgPosition } from "@/lan-types"

export function Tupoksi({ items }: { items: OrgPosition[] }) {
  return (
    <section className="mx-auto max-w-6xl border-t border-border px-4 py-12 sm:px-6 md:py-16">
      <Reveal>
        <SectionHeading
          title="Peran dan tanggung jawab"
          description="Rincian berikut menjelaskan tanggung jawab tiap posisi dalam pengelolaan kegiatan akademik dan administrasi program studi."
        />
      </Reveal>

      <div className="mt-10 md:mt-12">
        {items.map((item, index) => (
          <Reveal key={item.id} delay={index * 60}>
            <article className="grid gap-5 border-t border-border py-6 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
              <div>
                <p className="font-mono text-xs font-bold text-primary">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-heading font-semibold text-foreground">{item.jabatan}</h3>
                {item.nama && <p className="mt-1 text-sm text-muted-foreground">{item.nama}</p>}
              </div>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-border">
                {item.tupoksi.map((task) => <li key={task}>{task}</li>)}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}