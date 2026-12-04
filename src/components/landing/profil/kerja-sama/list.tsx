
"use client"

import { useMemo, useState } from "react"

import type { Mitra } from "@/lan-types"
import { Reveal } from "@/components/landing/reveal"
import { KerjaSamaIntro } from "@/components/landing/profil/kerja-sama/intro"
import { KerjaSamaToolbar } from "@/components/landing/profil/kerja-sama/filter"
import { KerjaSamaPagination } from "@/components/landing/profil/kerja-sama/pagination"
import { MitraCard } from "@/components/landing/profil/kerja-sama/card"
import { DetailMitraSheet } from "@/components/landing/profil/kerja-sama/detail-sheet"

const PER_HALAMAN = 10

export function KerjaSamaList({ data }: { data: Mitra[] }) {
  const [active, setActive] = useState("Semua")
  const [tahun, setTahun] = useState("Semua")
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Mitra | null>(null)

  const kategoris = useMemo(
    () => Array.from(new Set(data.map((m) => m.kategori))),
    [data]
  )

  const tahunList = useMemo(
    () =>
      Array.from(
        new Set(data.map((m) => new Date(m.mulai).getFullYear()))
      ).sort((a, b) => b - a),
    [data]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return data.filter((m) => {
      const cocokKategori =
        active === "Semua" || m.kategori === active

      const cocokTahun =
        tahun === "Semua" ||
        new Date(m.mulai).getFullYear() === Number(tahun)

      const cocokKata =
        q.length === 0 ||
        m.nama.toLowerCase().includes(q) ||
        m.ringkasan.toLowerCase().includes(q)

      return cocokKategori && cocokTahun && cocokKata
    })
  }, [data, active, tahun, query])

  const totalHalaman = Math.max(
    1,
    Math.ceil(filtered.length / PER_HALAMAN)
  )

  const ditampilkan = filtered.slice(
    (page - 1) * PER_HALAMAN,
    page * PER_HALAMAN
  )

  function gantiKategori(kategori: string) {
    setActive(kategori)
    setPage(1)
  }

  function gantiTahun(t: string) {
    setTahun(t)
    setPage(1)
  }

  function gantiKata(kata: string) {
    setQuery(kata)
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-8">
      <KerjaSamaIntro data={data} />

      <Reveal>
        <KerjaSamaToolbar
          kategoris={kategoris}
          active={active}
          onActiveChange={gantiKategori}
          tahunList={tahunList}
          tahun={tahun}
          onTahunChange={gantiTahun}
          query={query}
          onQueryChange={gantiKata}
        />
      </Reveal>

      {ditampilkan.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Belum ada mitra yang cocok dengan pencarian, kategori, atau tahun ini.
        </p>
      ) : (
        <div
          key={`${active}-${tahun}-${query}-${page}`}
          className="animate-in fade-in slide-in-from-bottom-2 grid gap-4 duration-300 md:grid-cols-2"
        >
          {ditampilkan.map((mitra, i) => (
            <Reveal key={mitra.slug} delay={i * 60}>
              <MitraCard
                mitra={mitra}
                index={i}
                onDetail={setSelected}
              />
            </Reveal>
          ))}
        </div>
      )}

      {totalHalaman > 1 && (
        <KerjaSamaPagination
          page={page}
          totalPages={totalHalaman}
          onChange={setPage}
        />
      )}

      <DetailMitraSheet
        mitra={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}
