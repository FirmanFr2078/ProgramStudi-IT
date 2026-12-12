"use client"

import { useCallback, useEffect, useState } from "react"

import type { KurikulumAdmin } from "@/types"

type KurikulumListResponse = {
  success: boolean
  data?: KurikulumAdmin[]
  message?: string
}

export function useKurikulumList() {
  const [data, setData] = useState<KurikulumAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchList = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch("/api/dashboard/kurikulum", { credentials: "include" })
      const result = (await response.json()) as KurikulumListResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal memuat daftar kurikulum.")
      }

      setData(result.data ?? [])
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat kurikulum.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Muatan awal ditulis inline (bukan manggil fetchList() di body efek) --
  // sama seperti catatan di use-periode-akademik-list.ts, biar nggak kena
  // eslint react-hooks/set-state-in-effect.
  useEffect(() => {
    let ignore = false

    fetch("/api/dashboard/kurikulum", { credentials: "include" })
      .then((response) => response.json() as Promise<KurikulumListResponse>)
      .then((result) => {
        if (ignore) return
        if (!result.success) {
          setErrorMessage(result.message ?? "Gagal memuat daftar kurikulum.")
        } else {
          setData(result.data ?? [])
        }
        setIsLoading(false)
      })
      .catch((error) => {
        if (ignore) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat kurikulum.")
        setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  async function deleteKurikulum(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/kurikulum/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      const result = (await response.json()) as { success: boolean; message?: string }

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus kurikulum.")
      }

      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  return { data, isLoading, errorMessage, deletingId, deleteKurikulum, refresh: fetchList }
}