import type { Metadata } from "next"

import { getFasilitas } from "@/data/fasilitas"
import { PageHeader } from "@/components/landing/page-header"
import { FasilitasGrid } from "@/components/landing/fasilitas/grid"

export const metadata: Metadata = {
  title: "Ruang Kelas",
  description:
    "Ruang Kelas Program Studi Teknik Informatika Universitas Islam Balitar: ruang kuliah dengan proyektor dan pendingin ruangan.",
}

export default async function RuangKelasPage() {
  const data = await getFasilitas("Ruang Kelas")

  return (
    <>
      <PageHeader
        title="Ruang Kelas"
        description="Ruang kuliah dengan proyektor dan pendingin ruangan untuk kegiatan belajar-mengajar."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <FasilitasGrid items={data} />
      </section>
    </>
  )
}