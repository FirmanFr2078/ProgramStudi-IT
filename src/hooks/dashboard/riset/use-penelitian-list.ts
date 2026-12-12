"use client"

import { useCallback, useEffect, useState } from "react"

import type { RisetAdmin } from "@/types"

import { RISET_API, risetFetch } from "./api"

export function usePenelitianList() {
  const [data, setData] = useState<RisetAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const muatInti = useCallback(() => {
    return risetFetch<RisetAdmin[]>(`${RISET_API}/penelitian`).then((result) => {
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

  async function deletePenelitian(id: string) {
    setDeletingId(id)
    setErrorMessage(null)
    const result = await risetFetch(`${RISET_API}/penelitian/${id}`, { method: "DELETE" })
    setDeletingId(null)

    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.filter((item) => item.id !== id))
    return true
  }

  /**
   * Dipanggil tiap drag selesai. Tampilan diupdate DULUAN (optimistic) biar
   * kerasa instan; kalau server nolak (mis. ada id nyasar), urutan lama
   * dikembalikan + pesan error ditampilkan.
   */
  async function reorderPenelitian(newOrder: RisetAdmin[]) {
    const sebelumnya = data
    setData(newOrder)
    setErrorMessage(null)

    const result = await risetFetch(`${RISET_API}/penelitian/urutan`, {
      method: "PATCH",
      json: { ids: newOrder.map((item) => item.id) },
    })

    if (!result.ok) {
      setData(sebelumnya)
      setErrorMessage(result.message)
      return false
    }
    return true
  }

  return { data, isLoading, errorMessage, deletingId, deletePenelitian, reorderPenelitian, refresh }
}