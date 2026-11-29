"use client"

import { useCallback, useEffect, useState } from "react"

import type { BentukInput, BentukRef, KategoriMitraInput, KategoriMitraRef } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch, type FieldErrors } from "./api"

// Satu implementasi untuk dua daftar referensi yang bentuk API-nya identik.
function useReferensi<TItem extends { id: string }, TInput>(path: "kategori" | "bentuk") {
  const url = `${KERJA_SAMA_API}/referensi/${path}`

  const [data, setData] = useState<TItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const muatInti = useCallback(() => {
    return kerjaSamaFetch<TItem[]>(url).then((result) => {
      if (result.ok) {
        setData(result.data)
        setErrorMessage(null)
      } else {
        setErrorMessage(result.message)
      }
      setIsLoading(false)
    })
  }, [url])

  const refresh = useCallback(
    (showLoading = true) => {
      if (showLoading) setIsLoading(true)
      return muatInti()
    },
    [muatInti],
  )

  useEffect(() => {
    muatInti()
  }, [muatInti])

  async function simpan(method: "POST" | "PATCH", target: string, input: TInput) {
    setIsSaving(true)
    setErrorMessage(null)
    setFieldErrors({})

    const result = await kerjaSamaFetch<TItem>(target, { method, json: input })
    setIsSaving(false)

    if (!result.ok) {
      setErrorMessage(result.message)
      if (result.errors) setFieldErrors(result.errors)
      return false
    }
    await refresh(false) // urutan dari server (urutan, nama) tetap jadi acuan
    return true
  }

  const create = (input: TInput) => simpan("POST", url, input)
  const update = (id: string, input: TInput) => simpan("PATCH", `${url}/${id}`, input)

  async function remove(id: string) {
    setErrorMessage(null)
    const result = await kerjaSamaFetch(`${url}/${id}`, { method: "DELETE" })
    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    await refresh(false)
    return true
  }

  return { data, isLoading, isSaving, errorMessage, fieldErrors, create, update, remove, refresh }
}

export const useKategoriMitra = () => useReferensi<KategoriMitraRef, KategoriMitraInput>("kategori")
export const useBentuk = () => useReferensi<BentukRef, BentukInput>("bentuk")