"use client"

import { useCallback, useState } from "react"

import type { JadwalAdmin } from "@/types"

type JadwalListResponse = { success: boolean; data?: JadwalAdmin[]; periodeId?: string | null; message?: string }
type DeleteResponse = { success: boolean; message?: string }

function buildUrl(id: string) {
  if (id === "") return "/api/dashboard/jadwal"
  if (id === "all") return "/api/dashboard/jadwal?periodeId=all"
  return `/api/dashboard/jadwal?periodeId=${id}`
}

export function useJadwalList() {
  // "" = belum tahu (lagi resolve periode aktif dari server), "all" = tanpa
  // filter, selain itu id periode spesifik. SENGAJA bukan `string | null` --
  // Select di UI wajib controlled sejak render pertama (lihat catatan di
  // JadwalTable), dan "" tetap dianggap controlled, beda dari null/undefined.
  const [periodeId, setPeriodeIdState] = useState("")
  const [data, setData] = useState<JadwalAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)

  const fetchForPeriode = useCallback(async (id: string) => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch(buildUrl(id), { credentials: "include" })
      const result = (await response.json()) as JadwalListResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal memuat daftar jadwal.")
      }

      setData(result.data ?? [])
      if (result.periodeId) setPeriodeIdState(result.periodeId)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat jadwal.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const controllerRef = useState(() => new AbortController())[0]
  if (!hasLoaded) {
    setHasLoaded(true)
    fetch(buildUrl(""), { credentials: "include", signal: controllerRef.signal })
      .then((response) => response.json() as Promise<JadwalListResponse>)
      .then((result) => {
        if (controllerRef.signal.aborted) return
        if (!result.success) {
          setErrorMessage(result.message ?? "Gagal memuat daftar jadwal.")
        } else {
          setData(result.data ?? [])
          if (result.periodeId) setPeriodeIdState(result.periodeId)
        }
        setIsLoading(false)
      })
      .catch((error) => {
        if (controllerRef.signal.aborted) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat jadwal.")
        setIsLoading(false)
      })
  }

  const upsert = useCallback((item: JadwalAdmin) => {
    setData((prev) => {
      const exists = prev.some((row) => row.id === item.id)
      return exists ? prev.map((row) => (row.id === item.id ? item : row)) : [...prev, item]
    })
  }, [])

  function selectPeriode(id: string) {
    setPeriodeIdState(id)
    fetchForPeriode(id)
  }

  async function deleteJadwal(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/jadwal/${id}`, { method: "DELETE", credentials: "include" })
      const result = (await response.json()) as DeleteResponse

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

  return { periodeId, selectPeriode, data, isLoading, errorMessage, deletingId, deleteJadwal, upsert }
}