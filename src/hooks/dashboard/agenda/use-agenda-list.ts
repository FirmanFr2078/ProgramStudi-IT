"use client"

import { useCallback, useEffect, useState } from "react"

import type { AgendaAdmin } from "@/types"

type AgendaListResponse = {
  success: boolean
  data?: AgendaAdmin[]
  message?: string
}

type DeleteResponse = {
  success: boolean
  message?: string
}

export function useAgendaList() {
  const [data, setData] = useState<AgendaAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchList = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch("/api/dashboard/agenda", { credentials: "include" })
      const result = (await response.json()) as AgendaListResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal memuat daftar agenda.")
      }

      setData(result.data ?? [])
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat agenda.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false

    fetch("/api/dashboard/agenda", { credentials: "include" })
      .then((response) => response.json() as Promise<AgendaListResponse>)
      .then((result) => {
        if (ignore) return
        if (!result.success) {
          setErrorMessage(result.message ?? "Gagal memuat daftar agenda.")
        } else {
          setData(result.data ?? [])
        }
        setIsLoading(false)
      })
      .catch((error) => {
        if (ignore) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat agenda.")
        setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  async function deleteAgenda(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/agenda/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      const result = (await response.json()) as DeleteResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus agenda.")
      }

      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  return { data, isLoading, errorMessage, deletingId, deleteAgenda, refresh: fetchList }
}