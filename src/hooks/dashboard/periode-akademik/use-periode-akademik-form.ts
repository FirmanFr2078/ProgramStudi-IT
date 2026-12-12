"use client"

import { useState } from "react"

import type { PeriodeAkademikAdmin, PeriodeAkademikInput, SemesterPeriode } from "@/types"

type PeriodeFormResponse = {
  success: boolean
  data?: PeriodeAkademikAdmin
  message?: string
  errors?: Record<string, string[] | undefined>
}

const EMPTY_VALUES: PeriodeAkademikInput = {
  tahunAjaran: "",
  semester: "Ganjil" as SemesterPeriode,
}

type Options = {
  // Halaman yang pakai hook ini yang menentukan apa yang terjadi setelah
  // sukses (tutup modal, pindah tab, dsb) -- belum ada halaman Jadwal/Kalender
  // jadi belum bisa dipastikan bentuknya "redirect ke mana", makanya dibuat
  // callback, bukan router.push() yang nebak tujuan.
  onSuccess?: (periode: PeriodeAkademikAdmin) => void
}

export function usePeriodeAkademikForm(initial?: PeriodeAkademikAdmin, options?: Options) {
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<PeriodeAkademikInput>(
    initial ? { tahunAjaran: initial.tahunAjaran, semester: initial.semester } : EMPTY_VALUES,
  )
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof PeriodeAkademikInput>(key: K, value: PeriodeAkademikInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function submit() {
    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const url = isEditing ? `/api/dashboard/periode-akademik/${initial?.id}` : "/api/dashboard/periode-akademik"
      const method = isEditing ? "PATCH" : "POST"
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(values),
      })
      const result = (await response.json()) as PeriodeFormResponse

      if (!response.ok || !result.success) {
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message ?? "Gagal menyimpan periode akademik.")
        return
      }

      if (result.data) options?.onSuccess?.(result.data)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return { values, setField, fieldErrors, isSubmitting, errorMessage, submit, isEditing }
}