import type { Metadata } from "next"

import { getStrukturTreePublic } from "@/database/struktur"
import { PageHeader } from "@/components/landing/page-header"
import { Reveal } from "@/components/landing/reveal"
import { SectionHeading } from "@/components/landing/section-heading"
import { StrukturCanvas } from "@/components/shared/struktur/struktur-canvas"
import { TupoksiList } from "@/components/landing/profil/organisasi/tupoksi-list"

export const metadata: Metadata = {
  title: "Struktur Organisasi",
  description:
    "Struktur organisasi dan tugas pokok fungsi pengelola Program Studi Teknik Informatika Universitas Islam Balitar.",
}

export default async function StrukturOrganisasiPage() {
  const posisi = await getStrukturTreePublic()

  return (
    <>
      <PageHeader
        title="Struktur Organisasi"
        description="Susunan pengelola Program Studi Teknik Informatika beserta tugas pokok dan fungsinya masing-masing."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 md:pb-16">
        <Reveal>
          <SectionHeading
            title="Pengelola program studi"
            description="Hubungan kerja dari Ketua Program Studi, diteruskan ke bidang koordinasi, hingga tenaga pelaksana."
          />
        </Reveal>

        <Reveal delay={100}>
          <StrukturCanvas
            posisi={posisi}
            readOnly
            spineColor="color-mix(in oklab, white 55%, transparent)"
            className="mt-8 h-130 w-full rounded-xl border bg-muted/10"
          />
        </Reveal>
      </section>

      <TupoksiList posisi={posisi} />
    </>
  )
}