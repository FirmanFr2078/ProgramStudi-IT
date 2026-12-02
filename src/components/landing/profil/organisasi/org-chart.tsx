import { Reveal } from "@/components/landing/reveal"
import { SectionHeading } from "@/components/landing/section-heading"
import { OrgChartCanvas } from "@/components/landing/profil/organisasi/org-chart-canvas"
import type { StrukturOrganisasi } from "@/lan-types"

export function OrgChart({ data }: { data: StrukturOrganisasi }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 md:pb-16">
      <Reveal>
        <SectionHeading
          title="Pengelola program studi"
          description="Hubungan kerja dimulai dari pimpinan fakultas, diteruskan kepada pengelola program studi, lalu dibagi ke bidang koordinasi dan tenaga pelaksana."
        />
      </Reveal>

      <Reveal delay={100}>
        <OrgChartCanvas data={data} />
      </Reveal>
    </section>
  )
}