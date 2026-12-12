"use client"

import { useCallback, useEffect, useState } from "react"

import type { PeriodeAkademikAdmin } from "@/types"

type ListResponse = { success: boolean; data?: PeriodeAkademikAdmin[]; message?: string }
type MutationResponse = { success: boolean; data?: PeriodeAkademikAdmin; message?: string }
type DeleteResponse = { success: boolean; message?: string }

const ENDPOINT = "/api/dashboard/periode-akademik"

async function requestList(signal?: AbortSignal): Promise<PeriodeAkademikAdmin[]> {
  const response = await fetch(ENDPOINT, { credentials: "include", signal })
  const result = (await response.json()) as ListResponse

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? "Gagal memuat daftar periode akademik.")
  }
  return result.data ?? []
}

export function usePeriodeAkademikList() {
  const [data, setData] = useState<PeriodeAkademikAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [activatingId, setActivatingId] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    requestList(controller.signal)
      .then((items) => setData(items))
      .catch((error) => {
        if (controller.signal.aborted) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat periode akademik.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  /** Dipanggil setelah create/edit berhasil -- update baris di memori tanpa fetch ulang. */
  const upsert = useCallback((item: PeriodeAkademikAdmin) => {
    setData((prev) => {
      const exists = prev.some((row) => row.id === item.id)
      return exists ? prev.map((row) => (row.id === item.id ? item : row)) : [...prev, item]
    })
  }, [])

  async function deletePeriode(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as DeleteResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus periode akademik.")
      }

      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  /**
   * Beda dari toggleAktif di Pengguna (yang cuma mengubah 1 baris): di sini
   * SEMUA baris lain ikut berubah jadi nonaktif di server (lihat
   * aktifkanPeriodeAkademik). Jadi di client juga di-update optimistically
   * untuk semua baris, bukan cuma baris yang diklik.
   */
  async function aktifkanPeriode(id: string) {
    setActivatingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`${ENDPOINT}/${id}/aktifkan`, { method: "POST", credentials: "include" })
      const result = (await response.json()) as MutationResponse

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "Gagal mengaktifkan periode akademik.")
      }

      const activated = result.data
      setData((prev) => prev.map((row) => (row.id === activated.id ? activated : { ...row, aktif: false })))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mengaktifkan.")
    } finally {
      setActivatingId(null)
    }
  }

  return { data, isLoading, errorMessage, deletingId, activatingId, deletePeriode, aktifkanPeriode, upsert }
}