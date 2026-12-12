"use client"

import { useCallback, useEffect, useState } from "react"

import type { PeriodeAkademikAdmin } from "@/types"

type PeriodeListResponse = {
  success: boolean
  data?: PeriodeAkademikAdmin[]
  message?: string
}

type MutationResponse = {
  success: boolean
  data?: PeriodeAkademikAdmin
  message?: string
}

export function usePeriodeAkademikList() {
  const [data, setData] = useState<PeriodeAkademikAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [activatingId, setActivatingId] = useState<string | null>(null)

  const fetchList = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch("/api/dashboard/periode-akademik", { credentials: "include" })
      const result = (await response.json()) as PeriodeListResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal memuat daftar periode akademik.")
      }

      setData(result.data ?? [])
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat periode akademik.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Muatan awal TIDAK manggil fetchList() langsung -- eslint
  // react-hooks/set-state-in-effect menolak pola itu. Logiknya ditulis
  // ulang inline di sini (dengan flag `ignore` biar aman dari race
  // condition/unmount); fetchList tetap dipakai terpisah untuk refresh
  // manual (dipanggil dari event handler: tombol, setelah delete/aktifkan).
  useEffect(() => {
    let ignore = false

    fetch("/api/dashboard/periode-akademik", { credentials: "include" })
      .then((response) => response.json() as Promise<PeriodeListResponse>)
      .then((result) => {
        if (ignore) return
        if (!result.success) {
          setErrorMessage(result.message ?? "Gagal memuat daftar periode akademik.")
        } else {
          setData(result.data ?? [])
        }
        setIsLoading(false)
      })
      .catch((error) => {
        if (ignore) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat periode akademik.")
        setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  async function deletePeriode(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/periode-akademik/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      const result = (await response.json()) as { success: boolean; message?: string }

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

  async function aktifkanPeriode(id: string) {
    setActivatingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/periode-akademik/${id}/aktifkan`, {
        method: "POST",
        credentials: "include",
      })
      const result = (await response.json()) as MutationResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal mengaktifkan periode akademik.")
      }

      // Server yang menentukan periode mana jadi aktif/nonaktif -- tarik ulang
      // daftar lengkap biar status semua baris ikut sinkron, bukan cuma 1 baris.
      await fetchList()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mengaktifkan.")
    } finally {
      setActivatingId(null)
    }
  }

  return {
    data,
    isLoading,
    errorMessage,
    deletingId,
    activatingId,
    deletePeriode,
    aktifkanPeriode,
    refresh: fetchList,
  }
}