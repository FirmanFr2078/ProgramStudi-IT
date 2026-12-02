"use client"

import { useCallback, useEffect, useState } from "react"

import type { LangkahAdmin, LangkahInput } from "@/types"

type ListResponse = { success: boolean; data?: LangkahAdmin[]; message?: string }
type MutationResponse = { success: boolean; data?: LangkahAdmin; message?: string }
type DeleteResponse = { success: boolean; message?: string }

const ENDPOINT = "/api/dashboard/pendaftaran/langkah"

async function requestList(signal?: AbortSignal): Promise<LangkahAdmin[]> {
  const response = await fetch(ENDPOINT, { credentials: "include", signal })
  const result = (await response.json()) as ListResponse

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? "Gagal memuat daftar tahapan pendaftaran.")
  }
  return result.data ?? []
}

function toInput(item: LangkahAdmin): LangkahInput {
  return { judul: item.judul, deskripsi: item.deskripsi, urutan: item.urutan }
}

export function useLangkahList() {
  const [data, setData] = useState<LangkahAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [movingId, setMovingId] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    requestList(controller.signal)
      .then((items) => setData(items))
      .catch((error) => {
        if (controller.signal.aborted) return
        setErrorMessage(
          error instanceof Error ? error.message : "Terjadi kesalahan saat memuat tahapan pendaftaran.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const upsert = useCallback((item: LangkahAdmin) => {
    setData((prev) => {
      const exists = prev.some((row) => row.id === item.id)
      const next = exists ? prev.map((row) => (row.id === item.id ? item : row)) : [...prev, item]
      return next.sort((a, b) => a.urutan - b.urutan)
    })
  }, [])

  async function patchLangkah(id: string, input: LangkahInput) {
    const response = await fetch(`${ENDPOINT}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    })
    const result = (await response.json()) as MutationResponse
    if (!response.ok || !result.success || !result.data) {
      throw new Error(result.message ?? "Gagal menyimpan tahapan pendaftaran.")
    }
    return result.data
  }

  async function deleteLangkahItem(id: string) {
    setDeletingId(id)
    setErrorMessage(null)
    try {
      const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as DeleteResponse
      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus tahapan pendaftaran.")
      }
      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  async function moveLangkah(item: LangkahAdmin, direction: -1 | 1) {
    const sorted = [...data].sort((a, b) => a.urutan - b.urutan)
    const index = sorted.findIndex((row) => row.id === item.id)
    const targetIndex = index + direction
    if (index < 0 || targetIndex < 0 || targetIndex >= sorted.length) return

    const neighbor = sorted[targetIndex]
    setMovingId(item.id)
    setErrorMessage(null)

    try {
      const [updatedItem, updatedNeighbor] = await Promise.all([
        patchLangkah(item.id, { ...toInput(item), urutan: neighbor.urutan }),
        patchLangkah(neighbor.id, { ...toInput(neighbor), urutan: item.urutan }),
      ])
      upsert(updatedItem)
      upsert(updatedNeighbor)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mengubah urutan.")
    } finally {
      setMovingId(null)
    }
  }

  return {
    data: [...data].sort((a, b) => a.urutan - b.urutan),
    isLoading,
    errorMessage,
    deletingId,
    movingId,
    deleteLangkah: deleteLangkahItem,
    moveLangkah,
    upsert,
  }
}