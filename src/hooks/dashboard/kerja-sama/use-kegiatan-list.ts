"use client"

import { useCallback, useEffect, useState } from "react"

import type { KegiatanAdmin } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch } from "./api"

/** Saring per mitra (`mitraId`) atau per naskah (`kerjaSamaId`); kosong = semua kegiatan. */
export function useKegiatanList(options: { mitraId?: string; kerjaSamaId?: string } = {}) {
  const params = new URLSearchParams()
  if (options.mitraId) params.set("mitraId", options.mitraId)
  if (options.kerjaSamaId) params.set("kerjaSamaId", options.kerjaSamaId)
  const query = params.toString()
  const url = `${KERJA_SAMA_API}/kegiatan${query ? `?${query}` : ""}`

  const [data, setData] = useState<KegiatanAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // setState ada di dalam closure .then() -> aman dipanggil langsung dari efek mount.
  const muatInti = useCallback(() => {
    return kerjaSamaFetch<KegiatanAdmin[]>(url).then((result) => {
      if (result.ok) {
        setData(result.data)
        setErrorMessage(null)
      } else {
        setErrorMessage(result.message)
      }
      setIsLoading(false)
    })
  }, [url])

  // Dipicu dari luar efek (tombol, komponen lain) -> boleh set isLoading(true) sinkron.
  const refresh = useCallback(() => {
    setIsLoading(true)
    return muatInti()
  }, [muatInti])

  useEffect(() => {
    muatInti()
  }, [muatInti])

  async function deleteKegiatan(id: string) {
    setDeletingId(id)
    setErrorMessage(null)
    const result = await kerjaSamaFetch(`${KERJA_SAMA_API}/kegiatan/${id}`, { method: "DELETE" })
    setDeletingId(null)

    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.filter((item) => item.id !== id))
    return true
  }

  return { data, isLoading, errorMessage, deletingId, deleteKegiatan, refresh }
}