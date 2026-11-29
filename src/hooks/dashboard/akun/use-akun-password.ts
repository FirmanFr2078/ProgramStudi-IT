"use client"

import { useState } from "react"

const API_URL = "/api/dashboard/akun/password"

type FieldErrors = Record<string, string[] | undefined>

type PasswordResponse = {
  success: boolean
  message?: string
  errors?: FieldErrors
}

export function useAkunPassword() {
  const [passwordLama, setPasswordLama] = useState("")
  const [passwordBaru, setPasswordBaru] = useState("")
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function reset() {
    setPasswordLama("")
    setPasswordBaru("")
    setKonfirmasiPassword("")
    setFieldErrors({})
  }

  async function submit() {
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)
    setFieldErrors({})

    try {
      const response = await fetch(API_URL, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ passwordLama, passwordBaru, konfirmasiPassword }),
      })
      const result = (await response.json()) as PasswordResponse

      if (!response.ok || !result.success) {
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message ?? (result.errors ? "Periksa kembali isian yang ditandai." : "Gagal mengganti password."))
        return
      }

      reset()
      setSuccessMessage("Password berhasil diganti.")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    passwordLama, setPasswordLama,
    passwordBaru, setPasswordBaru,
    konfirmasiPassword, setKonfirmasiPassword,
    fieldErrors, isSubmitting, errorMessage, successMessage, submit,
  }
}