import type { Metadata } from "next"

import { PageHeader } from "@/components/landing/page-header"
import { RisetTable } from "@/components/landing/riset/riset-table"
import { getPengabdian } from "@/data/pengabdian"

export const metadata: Metadata = {
  title: "Hasil Pengabdian",
  description:
    "Kegiatan pengabdian kepada masyarakat oleh dosen Program Studi Teknik Informatika Universitas Islam Balitar.",
}

export default async function PengabdianPage() {
  const data = await getPengabdian()

  return (
    <>
      <PageHeader
        title="Hasil Pengabdian"
        description="Kegiatan pengabdian kepada masyarakat oleh dosen Program Studi Teknik Informatika, dari pelatihan UMKM hingga pendampingan sekolah."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <RisetTable items={data} labelJudul="Judul Pengabdian" />
      </section>
    </>
  )
}