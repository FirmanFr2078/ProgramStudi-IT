"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import type { AkunSelf } from "@/types"

export const AKUN_FOTO_MAX_SIZE = 2 * 1024 * 1024
export const AKUN_FOTO_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

const API_URL = "/api/dashboard/akun"

type FieldErrors = Record<string, string[] | undefined>

type ProfilResponse = {
  success: boolean
  data?: AkunSelf
  message?: string
  errors?: FieldErrors
}

type UploadResponse = {
  success: boolean
  data?: { path: string; url: string }
  message?: string
}

type UseAkunProfilOptions = {
  /** Dipanggil dengan data terbaru dari server setelah submit berhasil -- dipakai parent utk sinkronkan state (mis. cache nav-user), bukan via effect. */
  onSuccess?: (data: AkunSelf) => void
}

export function useAkunProfil(initial: AkunSelf, options?: UseAkunProfilOptions) {
  const router = useRouter()

  const [nama, setNama] = useState(initial.nama)
  const [fotoPath, setFotoPath] = useState(initial.fotoPath)
  const [fotoPreview, setFotoPreview] = useState<string | null>(initial.foto)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Foto yang sudah dipilih tapi BELUM dikirim ke Storage -- upload baru
  // terjadi saat submit, jadi batal/tutup dialog tidak meninggalkan file sampah.
  const pendingFotoRef = useRef<File | null>(null)
  const objectUrlsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [])

  function setFotoFile(file: File): string | null {
    if (!AKUN_FOTO_ALLOWED_TYPES.includes(file.type)) {
      return "Format foto tidak didukung. Gunakan JPG, PNG, atau WebP."
    }
    if (file.size > AKUN_FOTO_MAX_SIZE) {
      return "Ukuran foto terlalu besar. Maksimal 2 MB."
    }

    const objectUrl = URL.createObjectURL(file)
    objectUrlsRef.current.add(objectUrl)
    pendingFotoRef.current = file
    setFotoPreview(objectUrl)
    return null
  }

  function removeFoto() {
    pendingFotoRef.current = null
    setFotoPreview(null)
    setFotoPath(null)
  }

  async function uploadFoto(file: File) {
    const body = new FormData()
    body.set("file", file)

    const response = await fetch(`${API_URL}/upload`, { method: "POST", credentials: "include", body })
    const result = (await response.json()) as UploadResponse

    if (!response.ok || !result.success || !result.data) {
      throw new Error(result.message ?? "Gagal mengunggah foto.")
    }
    return result.data
  }

  async function deleteUploadedFoto(path: string) {
    try {
      await fetch(`${API_URL}/upload`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ path }),
      })
    } catch {
      // rollback best-effort
    }
  }

  async function submit() {
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)
    setFieldErrors({})

    let uploaded: { path: string; url: string } | null = null

    try {
      if (pendingFotoRef.current) {
        uploaded = await uploadFoto(pendingFotoRef.current)
      }

      const response = await fetch(API_URL, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nama: nama.trim(), foto: uploaded?.path ?? fotoPath }),
      })
      const result = (await response.json()) as ProfilResponse

      if (!response.ok || !result.success) {
        if (uploaded) await deleteUploadedFoto(uploaded.path)
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message ?? "Gagal menyimpan profil.")
        return
      }

      pendingFotoRef.current = null
      if (result.data) {
        setFotoPath(result.data.fotoPath)
        setFotoPreview(result.data.foto)
        options?.onSuccess?.(result.data)
      }
      setSuccessMessage("Profil berhasil diperbarui.")
      router.refresh() // nama/foto di nav-user (server component) ikut ter-update
    } catch (error) {
      if (uploaded) await deleteUploadedFoto(uploaded.path)
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return { nama, setNama, fotoPreview, setFotoFile, removeFoto, fieldErrors, isSubmitting, errorMessage, successMessage, submit }
}