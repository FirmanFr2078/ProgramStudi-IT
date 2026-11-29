"use client"

import { useCallback, useEffect, useState } from "react"

import type { NaskahAdmin } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch } from "./api"

/** `mitraId` diisi untuk tab Naskah di halaman satu mitra; kosong = semua naskah. */
export function useNaskahList(options: { mitraId?: string } = {}) {
  const { mitraId } = options
  const url = `${KERJA_SAMA_API}/naskah${mitraId ? `?mitraId=${mitraId}` : ""}`

  const [data, setData] = useState<NaskahAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const muatInti = useCallback(() => {
    return kerjaSamaFetch<NaskahAdmin[]>(url).then((result) => {
      if (result.ok) {
        setData(result.data)
        setErrorMessage(null)
      } else {
        setErrorMessage(result.message)
      }
      setIsLoading(false)
    })
  }, [url])

  const refresh = useCallback(() => {
    setIsLoading(true)
    return muatInti()
  }, [muatInti])

  useEffect(() => {
    muatInti()
  }, [muatInti])

  /**
   * Menghapus naskah ikut menghapus semua kegiatan dan berkasnya. Dialog konfirmasi
   * wajib menampilkan `jumlahKegiatan`. Naskah yang masih jadi induk ditolak (409).
   */
  async function deleteNaskah(id: string) {
    setDeletingId(id)
    setErrorMessage(null)
    const result = await kerjaSamaFetch(`${KERJA_SAMA_API}/naskah/${id}`, { method: "DELETE" })
    setDeletingId(null)

    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.filter((item) => item.id !== id))
    return true
  }

  return { data, isLoading, errorMessage, deletingId, deleteNaskah, refresh }
}