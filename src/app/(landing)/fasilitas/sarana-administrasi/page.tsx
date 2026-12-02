import type { Metadata } from "next"

import { getFasilitas } from "@/data/fasilitas"
import { PageHeader } from "@/components/landing/page-header"
import { FasilitasGrid } from "@/components/landing/fasilitas/grid"

export const metadata: Metadata = {
  title: "Sarana Administrasi",
  description:
    "Sarana administrasi Program Studi Teknik Informatika Universitas Islam Balitar",
}

export default async function SaranaAdministrasiPage() {
  const data = await getFasilitas("sarana administrasi")

  return (
    <>
      <PageHeader
        title="Sarana Administrasi"
        description="Ruang kerja Ketua Program Studi dan ruang Tata Usaha di Gedung A, tempat layanan administrasi akademik dan kemahasiswaan prodi."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <FasilitasGrid items={data} />
      </section>
    </>
  )
}