import { Reveal } from "@/components/landing/reveal"
import { SectionHeading } from "@/components/landing/section-heading"

export function Tujuan({ items }: { items: string[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <Reveal>
        <SectionHeading title="Tujuan program studi" />
      </Reveal>

      <div className="mt-8 divide-y divide-border border-y border-border">
        {items.map((item, i) => (
          <Reveal key={i} delay={i * 80}>
            <div className="grid gap-3 py-5 sm:grid-cols-[5rem_1fr] sm:items-start">
              <span className="font-mono text-sm font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
              <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{item}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}