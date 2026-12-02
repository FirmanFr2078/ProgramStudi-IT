import type { Metadata } from "next"

import { PageHeader } from "@/components/landing/page-header"
import { DaySchedule } from "@/components/landing/pendidikan/jadwal/day-schedule"
import { getJadwal } from "@/data/jadwal"

export const metadata: Metadata = {
  title: "Jadwal Kuliah",
  description:
    "Jadwal perkuliahan Program Studi Teknik Informatika Universitas Islam Balitar per hari, semester ganjil 2026/2027.",
}

export default async function JadwalPage() {
  const jadwal = await getJadwal()

  return (
    <>
      <PageHeader
        title="Jadwal Kuliah"
        description="Semester Ganjil 2026/2027 · Program Studi Teknik Informatika"
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 md:pb-24">
        <div className="max-w-3xl">
          <DaySchedule items={jadwal} />
        </div>
      </section>
    </>
  )
}