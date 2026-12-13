"use client"

import { useState } from "react"

import type { Hari, JadwalAdmin, JadwalInput } from "@/types"

type JadwalFormResponse = {
  success: boolean
  data?: JadwalAdmin
  message?: string
  errors?: Record<string, string[] | undefined>
}

function emptyValues(periodeId: string): JadwalInput {
  return {
    periodeId,
    hari: "Senin" as Hari,
    jamMulai: "",
    jamSelesai: "",
    mataKuliahId: "",
    kelas: "",
    dosenId: null,
    dosenNamaManual: null,
    ruang: "",
  }
}

type Options = {
  onSuccess?: (jadwal: JadwalAdmin) => void
}

export function useJadwalForm(periodeId: string, initial?: JadwalAdmin, options?: Options) {
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<JadwalInput>(
    initial
      ? {
          periodeId: initial.periodeId,
          hari: initial.hari,
          jamMulai: initial.jamMulai,
          jamSelesai: initial.jamSelesai,
          mataKuliahId: initial.mataKuliahId ?? "",
          kelas: initial.kelas,
          dosenId: initial.dosenId,
          // Dosen tersimpan tanpa FK -- entah karena dulu diketik manual,
          // entah karena FK-nya kehapus -- diperlakukan sama: muncul di
          // kolom manual, bukan dianggap error.
          dosenNamaManual: initial.dosenId ? null : initial.dosenNama,
          ruang: initial.ruang,
        }
      : emptyValues(periodeId),
  )
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof JadwalInput>(key: K, value: JadwalInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function submit() {
    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const url = isEditing ? `/api/dashboard/jadwal/${initial?.id}` : "/api/dashboard/jadwal"
      const method = isEditing ? "PATCH" : "POST"
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(values),
      })
      const result = (await response.json()) as JadwalFormResponse

      if (!response.ok || !result.success) {
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message ?? "Gagal menyimpan jadwal.")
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