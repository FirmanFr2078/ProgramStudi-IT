"use client"

import { useState } from "react"

import type { JenisMataKuliah, KurikulumAdmin, KurikulumInput, MataKuliahInput } from "@/types"

export type MataKuliahFormRow = MataKuliahInput & { localKey: string }

export type KurikulumFormValues = Omit<KurikulumInput, "mataKuliah"> & { mataKuliah: MataKuliahFormRow[] }

type KurikulumFormResponse = {
  success: boolean
  data?: KurikulumAdmin
  message?: string
  errors?: Record<string, string[] | undefined>
}

function makeMataKuliahRow(semester = 1): MataKuliahFormRow {
  return {
    localKey: crypto.randomUUID(),
    kode: "",
    nama: "",
    sks: 2,
    jenis: "Wajib" as JenisMataKuliah,
    semester,
  }
}

const EMPTY_VALUES: KurikulumFormValues = {
  nama: "",
  angkatanMulai: new Date().getFullYear(),
  angkatanSelesai: null,
  mataKuliah: [],
}

type Options = {
  onSuccess?: (kurikulum: KurikulumAdmin) => void
}

export function useKurikulumForm(initial?: KurikulumAdmin, options?: Options) {
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<KurikulumFormValues>(
    initial
      ? {
          nama: initial.nama,
          angkatanMulai: initial.angkatanMulai,
          angkatanSelesai: initial.angkatanSelesai,
          // `id` tiap baris dipertahankan di sini -- itu yang dipakai server
          // buat diffing (lihat catatan di updateKurikulum).
          mataKuliah: initial.mataKuliah.map((mk) => ({ ...mk, localKey: crypto.randomUUID() })),
        }
      : EMPTY_VALUES,
  )
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof KurikulumFormValues>(key: K, value: KurikulumFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function addMataKuliah(semester = 1) {
    setValues((prev) => ({ ...prev, mataKuliah: [...prev.mataKuliah, makeMataKuliahRow(semester)] }))
  }

  function updateMataKuliah(localKey: string, patch: Partial<MataKuliahFormRow>) {
    setValues((prev) => ({
      ...prev,
      mataKuliah: prev.mataKuliah.map((row) => (row.localKey === localKey ? { ...row, ...patch } : row)),
    }))
  }

  function removeMataKuliah(localKey: string) {
    setValues((prev) => ({ ...prev, mataKuliah: prev.mataKuliah.filter((row) => row.localKey !== localKey) }))
  }

  async function submit() {
    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const finalValues: KurikulumInput = {
        nama: values.nama,
        angkatanMulai: values.angkatanMulai,
        angkatanSelesai: values.angkatanSelesai,
        mataKuliah: values.mataKuliah.map((row) => ({
          id: row.id,
          kode: row.kode,
          nama: row.nama,
          sks: row.sks,
          jenis: row.jenis,
          semester: row.semester,
        })),
      }

      const url = isEditing ? `/api/dashboard/kurikulum/${initial?.id}` : "/api/dashboard/kurikulum"
      const method = isEditing ? "PATCH" : "POST"
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(finalValues),
      })
      const result = (await response.json()) as KurikulumFormResponse

      if (!response.ok || !result.success) {
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message ?? "Gagal menyimpan kurikulum.")
        return
      }

      if (result.data) options?.onSuccess?.(result.data)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    values,
    setField,
    addMataKuliah,
    updateMataKuliah,
    removeMataKuliah,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  }
}