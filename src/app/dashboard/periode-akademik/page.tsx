import { PeriodeAkademikTable } from "@/components/dashboard/periode-akademik/periode-akademik-table"

export default function Page() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Periode Akademik</h1>
        <p className="text-sm text-muted-foreground">
          Kelola tahun ajaran &amp; semester. Halaman ini sementara belum ada di menu sidebar -- nanti
          dipasang sebagai bagian dari halaman Jadwal/Kalender, bukan menu sendiri.
        </p>
      </div>
      <PeriodeAkademikTable />
    </div>
  )
}