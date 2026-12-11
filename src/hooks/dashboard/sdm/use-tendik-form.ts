"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { slugFromNama } from "@/lib/slug"
import type { TendikAdmin, UnitKerja } from "@/types"

export const FOTO_MAX_SIZE = 2 * 1024 * 1024
export const FOTO_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

const LIST_URL = "/dashboard/tendik"
const API_URL = "/api/dashboard/sdm/tendik"

export type TendikFormValues = {
  nama: string
  jabatan: string
  unitKerja: UnitKerja
  tugas: string[]
  lokasi: string
  jamLayanan: string
  pendidikan: string
  email: string
  telepon: string
  foto: string | null // path di Storage (bukan URL), null = tanpa foto
}

type FieldErrors = Record<string, string[] | undefined>

type FormResponse = {
  success: boolean
  data?: TendikAdmin
  message?: string
  errors?: FieldErrors
}

type UploadResponse = {
  success: boolean
  data?: { path: string; url: string }
  message?: string
}

const EMPTY_VALUES: TendikFormValues = {
  nama: "",
  jabatan: "",
  unitKerja: "Tata Usaha",
  tugas: [],
  lokasi: "",
  jamLayanan: "",
  pendidikan: "",
  email: "",
  telepon: "",
  foto: null,
}

function toFormValues(tendik: TendikAdmin): TendikFormValues {
  return {
    nama: tendik.nama,
    jabatan: tendik.jabatan,
    unitKerja: tendik.unitKerja,
    tugas: tendik.tugas,
    lokasi: tendik.lokasi,
    jamLayanan: tendik.jamLayanan,
    pendidikan: tendik.pendidikan,
    email: tendik.email,
    telepon: tendik.telepon ?? "",
    foto: tendik.fotoPath,
  }
}

function buildPayload(values: TendikFormValues, slug: string, foto: string | null) {
  return {
    slug,
    nama: values.nama.trim(),
    jabatan: values.jabatan.trim(),
    unitKerja: values.unitKerja,
    tugas: values.tugas,
    lokasi: values.lokasi.trim(),
    jamLayanan: values.jamLayanan.trim(),
    pendidikan: values.pendidikan.trim(),
    email: values.email.trim(),
    telepon: values.telepon.trim() || null,
    foto,
  }
}

export function useTendikForm(initial?: TendikAdmin) {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<TendikFormValues>(
    initial ? toFormValues(initial) : EMPTY_VALUES,
  )
  const [fotoPreview, setFotoPreview] = useState<string | null>(initial?.foto ?? null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const pendingFotoRef = useRef<File | null>(null)
  const objectUrlsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [])

  const slug = slugFromNama(values.nama)

  function setField<K extends keyof TendikFormValues>(key: K, value: TendikFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function setFotoFile(file: File): string | null {
    if (!FOTO_ALLOWED_TYPES.includes(file.type)) {
      return "Format foto tidak didukung. Gunakan JPG, PNG, atau WebP."
    }
    if (file.size > FOTO_MAX_SIZE) {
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
    setValues((prev) => ({ ...prev, foto: null }))
  }

  async function uploadFoto(file: File) {
    const body = new FormData()
    body.set("file", file)

    const response = await fetch(`${API_URL}/upload`, {
      method: "POST",
      credentials: "include",
      body,
    })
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
      // rollback best-effort, tidak boleh menghalangi pesan error ke pengguna
    }
  }

  async function submit() {
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    let uploaded: { path: string; url: string } | null = null

    try {
      if (pendingFotoRef.current) {
        uploaded = await uploadFoto(pendingFotoRef.current)
      }

      const response = await fetch(isEditing ? `${API_URL}/${initial?.id}` : API_URL, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(buildPayload(values, slug, uploaded?.path ?? values.foto)),
      })
      const result = (await response.json()) as FormResponse

      if (!response.ok || !result.success) {
        if (uploaded) await deleteUploadedFoto(uploaded.path)
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(
          result.message ??
            (result.errors
              ? "Periksa kembali isian yang ditandai."
              : "Gagal menyimpan data tendik."),
        )
        return
      }

      pendingFotoRef.current = null
      router.push(LIST_URL)
      router.refresh()
    } catch (error) {
      if (uploaded) await deleteUploadedFoto(uploaded.path)
      setErrorMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    values,
    setField,
    slug,
    fotoPreview,
    setFotoFile,
    removeFoto,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  }
}