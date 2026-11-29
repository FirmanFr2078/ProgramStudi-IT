"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { slugify } from "@/lib/slug"
import type { MitraAdmin, TingkatKerjaSama } from "@/types"

import { KERJA_SAMA_API, KERJA_SAMA_URL, kerjaSamaFetch, orNull, type FieldErrors } from "./api"

export const LOGO_MAX_SIZE = 2 * 1024 * 1024
export const LOGO_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

// Semua isian berupa string/array supaya mudah dipasang ke <Input>.
// Konversi ke bentuk payload API ada di buildPayload().
export type MitraFormValues = {
  nama: string
  namaSingkat: string
  kategoriId: string
  tingkat: TingkatKerjaSama
  negara: string
  kota: string
  website: string
  logo: string | null // path di Storage (bukan URL), null = tanpa logo
  ringkasan: string
  deskripsi: string[]
  tampilPublik: boolean
  unggulan: boolean
  tampilDiMbkm: boolean
  urutan: string
  kontakNama: string
  kontakJabatan: string
  kontakEmail: string
  kontakTelepon: string
  kontakPublik: boolean
  catatanInternal: string
}

const EMPTY_VALUES: MitraFormValues = {
  nama: "",
  namaSingkat: "",
  kategoriId: "",
  tingkat: "Nasional",
  negara: "Indonesia",
  kota: "",
  website: "",
  logo: null,
  ringkasan: "",
  deskripsi: [],
  tampilPublik: false, // draft sampai admin menyalakan
  unggulan: false,
  tampilDiMbkm: false,
  urutan: "0",
  kontakNama: "",
  kontakJabatan: "",
  kontakEmail: "",
  kontakTelepon: "",
  kontakPublik: false,
  catatanInternal: "",
}

function toFormValues(mitra: MitraAdmin): MitraFormValues {
  return {
    nama: mitra.nama,
    namaSingkat: mitra.namaSingkat ?? "",
    kategoriId: mitra.kategoriId,
    tingkat: mitra.tingkat,
    negara: mitra.negara,
    kota: mitra.kota ?? "",
    website: mitra.website ?? "",
    logo: mitra.logoPath,
    ringkasan: mitra.ringkasan,
    deskripsi: mitra.deskripsi,
    tampilPublik: mitra.tampilPublik,
    unggulan: mitra.unggulan,
    tampilDiMbkm: mitra.tampilDiMbkm,
    urutan: String(mitra.urutan),
    kontakNama: mitra.kontakNama ?? "",
    kontakJabatan: mitra.kontakJabatan ?? "",
    kontakEmail: mitra.kontakEmail ?? "",
    kontakTelepon: mitra.kontakTelepon ?? "",
    kontakPublik: mitra.kontakPublik,
    catatanInternal: mitra.catatanInternal ?? "",
  }
}

function buildPayload(values: MitraFormValues, slug: string, logo: string | null) {
  return {
    slug,
    nama: values.nama.trim(),
    namaSingkat: orNull(values.namaSingkat),
    kategoriId: values.kategoriId,
    tingkat: values.tingkat,
    negara: values.negara.trim(),
    kota: orNull(values.kota),
    website: orNull(values.website),
    logo,
    ringkasan: values.ringkasan.trim(),
    deskripsi: values.deskripsi,
    tampilPublik: values.tampilPublik,
    unggulan: values.unggulan,
    tampilDiMbkm: values.tampilDiMbkm,
    urutan: Number(values.urutan) || 0,
    kontakNama: orNull(values.kontakNama),
    kontakJabatan: orNull(values.kontakJabatan),
    kontakEmail: orNull(values.kontakEmail),
    kontakTelepon: orNull(values.kontakTelepon),
    kontakPublik: values.kontakPublik,
    catatanInternal: orNull(values.catatanInternal),
  }
}

export function useMitraForm(initial?: MitraAdmin) {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<MitraFormValues>(
    initial ? toFormValues(initial) : EMPTY_VALUES,
  )
  const [logoPreview, setLogoPreview] = useState<string | null>(initial?.logo ?? null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Logo yang sudah dipilih tapi BELUM dikirim ke Storage. Upload baru terjadi saat
  // submit, jadi Batal / pindah halaman tidak meninggalkan file sampah.
  const pendingLogoRef = useRef<File | null>(null)
  const objectUrlsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [])

  // Mitra baru: slug mengikuti nama. Mitra yang sudah ada: slug dipertahankan supaya
  // tautan /profil/kerja-sama/[slug] yang sudah tersebar tidak putus saat nama dikoreksi.
  const slug = initial ? initial.slug : slugify(values.nama)

  function setField<K extends keyof MitraFormValues>(key: K, value: MitraFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  /** Mengembalikan pesan error kalau file ditolak, null kalau diterima. */
  function setLogoFile(file: File): string | null {
    if (!LOGO_ALLOWED_TYPES.includes(file.type)) {
      return "Format logo tidak didukung. Gunakan JPG, PNG, atau WebP."
    }
    if (file.size > LOGO_MAX_SIZE) return "Ukuran logo terlalu besar. Maksimal 2 MB."

    const objectUrl = URL.createObjectURL(file)
    objectUrlsRef.current.add(objectUrl)
    pendingLogoRef.current = file
    setLogoPreview(objectUrl)
    return null
  }

  function removeLogo() {
    pendingLogoRef.current = null
    setLogoPreview(null)
    setValues((prev) => ({ ...prev, logo: null }))
  }

  async function uploadLogo(file: File) {
    const body = new FormData()
    body.set("file", file)
    const result = await kerjaSamaFetch<{ path: string; url: string }>(
      `${KERJA_SAMA_API}/mitra/upload`,
      { method: "POST", body },
    )
    if (!result.ok) throw new Error(result.message)
    return result.data
  }

  async function deleteUploadedLogo(path: string) {
    // rollback best-effort, tidak boleh menghalangi pesan error ke pengguna
    await kerjaSamaFetch(`${KERJA_SAMA_API}/mitra/upload`, { method: "DELETE", json: { path } })
  }

  async function submit() {
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    let uploaded: { path: string; url: string } | null = null

    try {
      if (pendingLogoRef.current) uploaded = await uploadLogo(pendingLogoRef.current)

      const result = await kerjaSamaFetch<MitraAdmin>(
        isEditing ? `${KERJA_SAMA_API}/mitra/${initial?.id}` : `${KERJA_SAMA_API}/mitra`,
        {
          method: isEditing ? "PATCH" : "POST",
          json: buildPayload(values, slug, uploaded?.path ?? values.logo),
        },
      )

      if (!result.ok) {
        if (uploaded) await deleteUploadedLogo(uploaded.path) // gagal simpan -> logo baru dibuang
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message)
        return
      }

      pendingLogoRef.current = null
      router.push(KERJA_SAMA_URL.mitra)
      router.refresh()
    } catch (error) {
      if (uploaded) await deleteUploadedLogo(uploaded.path)
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    values,
    setField,
    slug,
    logoPreview,
    setLogoFile,
    removeLogo,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  }
}