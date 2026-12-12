"use client"

import { useCallback, useEffect, useState } from "react"

import type { JadwalAdmin } from "@/types"

type JadwalListResponse = {
  success: boolean
  data?: JadwalAdmin[]
  periodeId?: string | null
  message?: string
}

function buildUrl(id: string | null) {
  return id ? `/api/dashboard/jadwal?periodeId=${id}` : "/api/dashboard/jadwal"
}

export function useJadwalList() {
  const [periodeId, setPeriodeIdState] = useState<string | null>(null)
  const [data, setData] = useState<JadwalAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Dipanggil dari EVENT HANDLER (klik tab periode, tombol refresh, setelah
  // delete) -- bukan dari dalam useEffect, jadi aman manggil setState langsung.
  const fetchForPeriode = useCallback(async (id: string | null) => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch(buildUrl(id), { credentials: "include" })
      const result = (await response.json()) as JadwalListResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal memuat daftar jadwal.")
      }

      setData(result.data ?? [])
      if (!id && result.periodeId) setPeriodeIdState(result.periodeId)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat jadwal.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Muatan awal ditulis inline (bukan manggil fetchForPeriode() di body
  // efek) -- pola sama dengan hook-hook sebelumnya, biar aman dari eslint
  // react-hooks/set-state-in-effect.
  useEffect(() => {
    let ignore = false

    fetch(buildUrl(null), { credentials: "include" })
      .then((response) => response.json() as Promise<JadwalListResponse>)
      .then((result) => {
        if (ignore) return
        if (!result.success) {
          setErrorMessage(result.message ?? "Gagal memuat daftar jadwal.")
        } else {
          setData(result.data ?? [])
          if (result.periodeId) setPeriodeIdState(result.periodeId)
        }
        setIsLoading(false)
      })
      .catch((error) => {
        if (ignore) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat jadwal.")
        setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  /** Dipakai dari UI (klik tab periode lain) -- event handler, bukan efek. */
  function selectPeriode(id: string) {
    setPeriodeIdState(id)
    fetchForPeriode(id)
  }

  async function deleteJadwal(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/jadwal/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as { success: boolean; message?: string }

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus jadwal.")
      }

      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  return {
    periodeId,
    selectPeriode,
    data,
    isLoading,
    errorMessage,
    deletingId,
    deleteJadwal,
    refresh: () => fetchForPeriode(periodeId),
  }
}