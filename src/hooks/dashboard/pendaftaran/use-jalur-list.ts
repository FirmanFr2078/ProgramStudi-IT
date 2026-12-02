"use client"

import { useCallback, useEffect, useState } from "react"

import type { JalurAdmin, JalurInput } from "@/types"

type ListResponse = { success: boolean; data?: JalurAdmin[]; message?: string }
type MutationResponse = { success: boolean; data?: JalurAdmin; message?: string }
type DeleteResponse = { success: boolean; message?: string }

const ENDPOINT = "/api/dashboard/pendaftaran/jalur"

async function requestList(signal?: AbortSignal): Promise<JalurAdmin[]> {
  const response = await fetch(ENDPOINT, { credentials: "include", signal })
  const result = (await response.json()) as ListResponse

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? "Gagal memuat daftar jalur pendaftaran.")
  }
  return result.data ?? []
}

function toInput(item: JalurAdmin): JalurInput {
  return {
    nama: item.nama,
    deskripsi: item.deskripsi,
    syarat: item.syarat,
    tautanDaftar: item.tautanDaftar,
    tampilPublik: item.tampilPublik,
    urutan: item.urutan,
  }
}

export function useJalurList() {
  const [data, setData] = useState<JalurAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [movingId, setMovingId] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    requestList(controller.signal)
      .then((items) => setData(items))
      .catch((error) => {
        if (controller.signal.aborted) return
        setErrorMessage(
          error instanceof Error ? error.message : "Terjadi kesalahan saat memuat jalur pendaftaran.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const upsert = useCallback((item: JalurAdmin) => {
    setData((prev) => {
      const exists = prev.some((row) => row.id === item.id)
      const next = exists ? prev.map((row) => (row.id === item.id ? item : row)) : [...prev, item]
      return next.sort((a, b) => a.urutan - b.urutan)
    })
  }, [])

  async function patchJalur(id: string, input: JalurInput) {
    const response = await fetch(`${ENDPOINT}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    })
    const result = (await response.json()) as MutationResponse
    if (!response.ok || !result.success || !result.data) {
      throw new Error(result.message ?? "Gagal menyimpan jalur pendaftaran.")
    }
    return result.data
  }

  async function deleteJalurItem(id: string) {
    setDeletingId(id)
    setErrorMessage(null)
    try {
      const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as DeleteResponse
      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus jalur pendaftaran.")
      }
      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  /** Tukar urutan dengan tetangga (atas/bawah) -- dua PATCH paralel, lalu update keduanya di memori. */
  async function moveJalur(item: JalurAdmin, direction: -1 | 1) {
    const sorted = [...data].sort((a, b) => a.urutan - b.urutan)
    const index = sorted.findIndex((row) => row.id === item.id)
    const targetIndex = index + direction
    if (index < 0 || targetIndex < 0 || targetIndex >= sorted.length) return

    const neighbor = sorted[targetIndex]
    setMovingId(item.id)
    setErrorMessage(null)

    try {
      const [updatedItem, updatedNeighbor] = await Promise.all([
        patchJalur(item.id, { ...toInput(item), urutan: neighbor.urutan }),
        patchJalur(neighbor.id, { ...toInput(neighbor), urutan: item.urutan }),
      ])
      upsert(updatedItem)
      upsert(updatedNeighbor)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mengubah urutan.")
    } finally {
      setMovingId(null)
    }
  }

  async function toggleTampilPublik(item: JalurAdmin) {
    setTogglingId(item.id)
    setErrorMessage(null)
    try {
      const updated = await patchJalur(item.id, { ...toInput(item), tampilPublik: !item.tampilPublik })
      upsert(updated)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mengubah status.")
    } finally {
      setTogglingId(null)
    }
  }

  return {
    data: [...data].sort((a, b) => a.urutan - b.urutan),
    isLoading,
    errorMessage,
    deletingId,
    togglingId,
    movingId,
    deleteJalur: deleteJalurItem,
    moveJalur,
    toggleTampilPublik,
    upsert,
  }
}