"use client"

import { useState } from "react"

import type { JalurAdmin } from "@/types"

const API_URL = "/api/dashboard/pendaftaran/jalur"

export type JalurFormValues = {
  nama: string
  deskripsi: string
  syarat: string[]
  tautanDaftar: string
  tampilPublik: boolean
}

type FieldErrors = Record<string, string[] | undefined>

type FormResponse = {
  success: boolean
  data?: JalurAdmin
  message?: string
  errors?: FieldErrors
}

const EMPTY_VALUES: JalurFormValues = {
  nama: "",
  deskripsi: "",
  syarat: [],
  tautanDaftar: "",
  tampilPublik: false,
}

function toFormValues(item: JalurAdmin): JalurFormValues {
  return {
    nama: item.nama,
    deskripsi: item.deskripsi,
    syarat: item.syarat,
    tautanDaftar: item.tautanDaftar ?? "",
    tampilPublik: item.tampilPublik,
  }
}

type UseJalurFormOptions = {
  /** Urutan utk item BARU -- diabaikan kalau sedang mode edit (urutan lama dipertahankan). */
  nextUrutan: number
  onSuccess?: (data: JalurAdmin) => void
}

export function useJalurForm(initial: JalurAdmin | undefined, options: UseJalurFormOptions) {
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<JalurFormValues>(initial ? toFormValues(initial) : EMPTY_VALUES)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof JalurFormValues>(key: K, value: JalurFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function submit(): Promise<boolean> {
    if (isSubmitting) return false

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const payload = {
        nama: values.nama.trim(),
        deskripsi: values.deskripsi.trim(),
        syarat: values.syarat,
        tautanDaftar: values.tautanDaftar.trim() || null,
        tampilPublik: values.tampilPublik,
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
          result.message ?? (result.errors ? "Periksa kembali isian yang ditandai." : "Gagal menyimpan jalur pendaftaran."),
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