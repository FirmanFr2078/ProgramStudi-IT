import type { Metadata } from "next"

import { PageHeader } from "@/components/landing/page-header"
import { HkiTable } from "@/components/landing/riset/hki-table"
import { getHki } from "@/data/hki"

export const metadata: Metadata = {
  title: "Hak Kekayaan Intelektual",
  description:
    "Karya dosen dan mahasiswa Program Studi Teknik Informatika Universitas Islam Balitar yang terdaftar sebagai Hak Kekayaan Intelektual (HKI).",
}

export default async function HkiPage() {
  const data = await getHki()

  return (
    <>
      <PageHeader
        title="Hak Kekayaan Intelektual"
        description="Karya dosen dan mahasiswa yang telah terdaftar sebagai Hak Kekayaan Intelektual (HKI), termasuk hak cipta aplikasi dan modul ajar."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <HkiTable items={data} />
      </section>
    </>
  )
}