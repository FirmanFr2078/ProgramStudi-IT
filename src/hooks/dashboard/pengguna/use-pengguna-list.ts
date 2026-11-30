"use client"

import { useCallback, useEffect, useState } from "react"

import type { PenggunaAdmin } from "@/types"

type ListResponse = { success: boolean; data?: PenggunaAdmin[]; message?: string }
type MutationResponse = { success: boolean; data?: PenggunaAdmin; message?: string }
type DeleteResponse = { success: boolean; message?: string }

const ENDPOINT = "/api/dashboard/pengguna"

async function requestList(signal?: AbortSignal): Promise<PenggunaAdmin[]> {
  const response = await fetch(ENDPOINT, { credentials: "include", signal })
  const result = (await response.json()) as ListResponse

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? "Gagal memuat daftar pengguna.")
  }
  return result.data ?? []
}

export function usePenggunaList() {
  const [data, setData] = useState<PenggunaAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    requestList(controller.signal)
      .then((items) => setData(items))
      .catch((error) => {
        if (controller.signal.aborted) return
        setErrorMessage(
          error instanceof Error ? error.message : "Terjadi kesalahan saat memuat pengguna.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  /** Dipanggil setelah create/edit/reset berhasil -- update baris di memori tanpa fetch ulang. */
  const upsert = useCallback((item: PenggunaAdmin) => {
    setData((prev) => {
      const exists = prev.some((row) => row.id === item.id)
      return exists ? prev.map((row) => (row.id === item.id ? item : row)) : [...prev, item]
    })
  }, [])

  async function deletePengguna(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as DeleteResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus pengguna.")
      }

      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  /** Aksi cepat Aktif/Nonaktif di baris -- kirim ulang field lain apa adanya, cuma isActive yang dibalik. */
  async function toggleAktif(item: PenggunaAdmin) {
    setTogglingId(item.id)
    setErrorMessage(null)

    try {
      const response = await fetch(`${ENDPOINT}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nama: item.nama,
          email: item.email,
          role: item.role,
          isActive: !item.isActive,
        }),
      })
      const result = (await response.json()) as MutationResponse

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "Gagal mengubah status akun.")
      }

      upsert(result.data)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mengubah status.")
    } finally {
      setTogglingId(null)
    }
  }

  return { data, isLoading, errorMessage, deletingId, togglingId, deletePengguna, toggleAktif, upsert }
}