"use client"

import { useCallback, useEffect, useState } from "react"

import type { KurikulumAdmin } from "@/types"

type ListResponse = { success: boolean; data?: KurikulumAdmin[]; message?: string }
type DeleteResponse = { success: boolean; message?: string }

const ENDPOINT = "/api/dashboard/kurikulum"

async function requestList(signal?: AbortSignal): Promise<KurikulumAdmin[]> {
  const response = await fetch(ENDPOINT, { credentials: "include", signal })
  const result = (await response.json()) as ListResponse

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? "Gagal memuat daftar kurikulum.")
  }
  return result.data ?? []
}

export function useKurikulumList() {
  const [data, setData] = useState<KurikulumAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    requestList(controller.signal)
      .then((items) => setData(items))
      .catch((error) => {
        if (controller.signal.aborted) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat kurikulum.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const upsert = useCallback((item: KurikulumAdmin) => {
    setData((prev) => {
      const exists = prev.some((row) => row.id === item.id)
      return exists ? prev.map((row) => (row.id === item.id ? item : row)) : [...prev, item]
    })
  }, [])

  async function deleteKurikulum(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as DeleteResponse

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

  return { data, isLoading, errorMessage, deletingId, deleteKurikulum, upsert }
}