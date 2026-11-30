"use client"

import { useState } from "react"

import { ROLES } from "@/config/auth"
import type { PenggunaAdmin, Role } from "@/types"

const API_URL = "/api/dashboard/pengguna"

export type PenggunaFormValues = {
  nama: string
  username: string
  email: string
  password: string
  role: Role
  isActive: boolean
}

type FieldErrors = Record<string, string[] | undefined>

type FormResponse = {
  success: boolean
  data?: PenggunaAdmin
  message?: string
  errors?: FieldErrors
}

const EMPTY_VALUES: PenggunaFormValues = {
  nama: "",
  username: "",
  email: "",
  password: "",
  role: ROLES[0],
  isActive: true,
}

function toFormValues(item: PenggunaAdmin): PenggunaFormValues {
  return {
    nama: item.nama,
    username: item.username,
    email: item.email,
    password: "", // password lama tidak pernah dikirim balik ke form
    role: item.role,
    isActive: item.isActive,
  }
}

type UsePenggunaFormOptions = {
  onSuccess?: (data: PenggunaAdmin) => void
}

/**
 * Dipakai utk create & edit sekaligus (beda endpoint/method/payload, state
 * form-nya sama). `initial` diisi = mode edit. Role diambil dari ROLES
 * (config/auth.ts) -- begitu ada role baru di sana, pilihan di sini otomatis
 * ikut nambah, tidak perlu ubah kode ini.
 */
export function usePenggunaForm(initial: PenggunaAdmin | undefined, options?: UsePenggunaFormOptions) {
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<PenggunaFormValues>(initial ? toFormValues(initial) : EMPTY_VALUES)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof PenggunaFormValues>(key: K, value: PenggunaFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function submit(): Promise<boolean> {
    if (isSubmitting) return false

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const payload = isEditing
        ? { nama: values.nama.trim(), email: values.email.trim(), role: values.role, isActive: values.isActive }
        : {
            nama: values.nama.trim(),
            username: values.username.trim(),
            email: values.email.trim(),
            password: values.password,
            role: values.role,
            isActive: values.isActive,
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
          result.message ?? (result.errors ? "Periksa kembali isian yang ditandai." : "Gagal menyimpan pengguna."),
        )
        return false
      }

      if (result.data) options?.onSuccess?.(result.data)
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