import type { Metadata } from "next"

import { getFasilitas } from "@/data/fasilitas"
import { PageHeader } from "@/components/landing/page-header"
import { FasilitasGrid } from "@/components/landing/fasilitas/grid"

export const metadata: Metadata = {
  title: "Laboratorium",
  description:
    "Laboratorium praktikum Program Studi Teknik Informatika Universitas Islam Balitar: jaringan, pemrograman, dan multimedia.",
}

export default async function LaboratoriumPage() {
  const data = await getFasilitas("Laboratorium")

  return (
    <>
      <PageHeader
        title="Laboratorium"
        description="Ruang praktikum yang menunjang pembelajaran berbasis proyek dan riset mahasiswa."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <FasilitasGrid items={data} />
      </section>
    </>
  )
}