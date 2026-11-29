"use client"

import { useCallback, useEffect, useState } from "react"

import type { MitraAdmin } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch } from "./api"

export function useMitraList() {
  const [data, setData] = useState<MitraAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const muatInti = useCallback(() => {
    return kerjaSamaFetch<MitraAdmin[]>(`${KERJA_SAMA_API}/mitra`).then((result) => {
      if (result.ok) {
        setData(result.data)
        setErrorMessage(null)
      } else {
        setErrorMessage(result.message)
      }
      setIsLoading(false)
    })
  }, [])

  const refresh = useCallback(() => {
    setIsLoading(true)
    return muatInti()
  }, [muatInti])

  useEffect(() => {
    muatInti()
  }, [muatInti])

  /** Mengembalikan true kalau terhapus. Mitra yang masih punya naskah ditolak server (409). */
  async function deleteMitra(id: string) {
    setDeletingId(id)
    setErrorMessage(null)
    const result = await kerjaSamaFetch(`${KERJA_SAMA_API}/mitra/${id}`, { method: "DELETE" })
    setDeletingId(null)

    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.filter((item) => item.id !== id))
    return true
  }

  return { data, isLoading, errorMessage, deletingId, deleteMitra, refresh }
}