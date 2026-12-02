"use client"

import { useState } from "react"

import type { LangkahAdmin } from "@/types"

const API_URL = "/api/dashboard/pendaftaran/langkah"

export type LangkahFormValues = {
  judul: string
  deskripsi: string
}

type FieldErrors = Record<string, string[] | undefined>

type FormResponse = {
  success: boolean
  data?: LangkahAdmin
  message?: string
  errors?: FieldErrors
}

const EMPTY_VALUES: LangkahFormValues = { judul: "", deskripsi: "" }

function toFormValues(item: LangkahAdmin): LangkahFormValues {
  return { judul: item.judul, deskripsi: item.deskripsi }
}

type UseLangkahFormOptions = {
  nextUrutan: number
  onSuccess?: (data: LangkahAdmin) => void
}

export function useLangkahForm(initial: LangkahAdmin | undefined, options: UseLangkahFormOptions) {
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<LangkahFormValues>(initial ? toFormValues(initial) : EMPTY_VALUES)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof LangkahFormValues>(key: K, value: LangkahFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function submit(): Promise<boolean> {
    if (isSubmitting) return false

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const payload = {
        judul: values.judul.trim(),
        deskripsi: values.deskripsi.trim(),
        urutan: initial ? initial.urutan : options.nextUrutan,
      }

      const response = await fetch(isEditing ? `${API_URL}/${initial?.id}` : API_URL, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      })
      const result = (await response.json()) as FormResponse

      if (!response.ok || !result.success) {
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(
          result.message ?? (result.errors ? "Periksa kembali isian yang ditandai." : "Gagal menyimpan tahapan pendaftaran."),
        )
        return false
      }

      if (result.data) options.onSuccess?.(result.data)
      return true
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return { values, setField, fieldErrors, isSubmitting, errorMessage, submit, isEditing }
}