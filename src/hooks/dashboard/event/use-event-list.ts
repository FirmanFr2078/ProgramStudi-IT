"use client"

import { useCallback, useEffect, useState } from "react"

import type { EventAdmin } from "@/types"

type EventListResponse = {
  success: boolean
  data?: EventAdmin[]
  message?: string
}

type DeleteResponse = {
  success: boolean
  message?: string
}

export function useEventList() {
  const [data, setData] = useState<EventAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchList = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch("/api/dashboard/event", { credentials: "include" })
      const result = (await response.json()) as EventListResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal memuat daftar event.")
      }

      setData(result.data ?? [])
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat event.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false

    fetch("/api/dashboard/event", { credentials: "include" })
      .then((response) => response.json() as Promise<EventListResponse>)
      .then((result) => {
        if (ignore) return
        if (!result.success) {
          setErrorMessage(result.message ?? "Gagal memuat daftar event.")
        } else {
          setData(result.data ?? [])
        }
        setIsLoading(false)
      })
      .catch((error) => {
        if (ignore) return
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat event.")
        setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  async function deleteEvent(id: string) {
    setDeletingId(id)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/event/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      const result = (await response.json()) as DeleteResponse

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gagal menghapus event.")
      }

      setData((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus.")
    } finally {
      setDeletingId(null)
    }
  }

  return { data, isLoading, errorMessage, deletingId, deleteEvent, refresh: fetchList }
}