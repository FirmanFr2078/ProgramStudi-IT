import type { Metadata } from "next"

import { getFasilitas } from "@/data/fasilitas"
import { PageHeader } from "@/components/landing/page-header"
import { FasilitasGrid } from "@/components/landing/fasilitas/grid"

export const metadata: Metadata = {
  title: "Perpustakaan",
  description:
    "Perpustakaan Program Studi Teknik Informatika Universitas Islam Balitar: koleksi buku, jurnal, dan ruang baca mahasiswa.",
}

export default async function PerpustakaanPage() {
  const data = await getFasilitas("Perpustakaan")

  return (
    <>
      <PageHeader
        title="Perpustakaan"
        description="Koleksi buku, jurnal, dan ruang baca untuk mendukung kegiatan akademik mahasiswa."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <FasilitasGrid items={data} />
      </section>
    </>
  )
}