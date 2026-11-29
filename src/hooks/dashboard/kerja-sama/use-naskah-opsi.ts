"use client"

import { useEffect, useState } from "react"

import type { NaskahOpsi } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch } from "./api"

/**
 * Daftar ringan naskah untuk dropdown (pilih induk, pilih naskah saat input kegiatan).
 * `mitraId` kosong ("") = belum ada mitra dipilih -> tidak mengambil apa-apa.
 * Menyaring jenis induk yang valid dilakukan komponen dengan tabel INDUK_NASKAH.
 */
export function useNaskahOpsi(mitraId: string) {
  const [state, setState] = useState<{ mitraId: string; data: NaskahOpsi[] } | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(mitraId))

  // `mitraId` berganti -> tandai loading SAAT RENDER (pola resmi React untuk "adjust
  // state saat prop berubah"), bukan lewat efek, supaya tidak ada setState sinkron
  // di dalam effect.
  const [mitraIdSebelumnya, setMitraIdSebelumnya] = useState(mitraId)
  if (mitraId !== mitraIdSebelumnya) {
    setMitraIdSebelumnya(mitraId)
    setIsLoading(Boolean(mitraId))
  }

  useEffect(() => {
    if (!mitraId) return

    let batal = false
    kerjaSamaFetch<NaskahOpsi[]>(`${KERJA_SAMA_API}/naskah/opsi?mitraId=${mitraId}`).then(
      (result) => {
        if (batal) return // pilihan mitra sudah berganti sebelum respons datang
        if (result.ok) setState({ mitraId, data: result.data })
        setIsLoading(false)
      },
    )
    return () => {
      batal = true
    }
  }, [mitraId])

  // Data milik mitra lain tidak boleh bocor ke dropdown saat mitra diganti.
  const data = mitraId && state?.mitraId === mitraId ? state.data : []
  return { data, isLoading }
}