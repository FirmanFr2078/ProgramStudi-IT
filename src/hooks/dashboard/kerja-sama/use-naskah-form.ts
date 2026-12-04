"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { todayJakarta } from "@/lib/kerja-sama-status"
import type { JenisNaskah, NaskahAdmin, StatusNaskah } from "@/types"

import { KERJA_SAMA_API, KERJA_SAMA_URL, kerjaSamaFetch, orNull, type FieldErrors } from "./api"

export const PREVIEW_MAX_SIZE = 2 * 1024 * 1024
export const PREVIEW_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

// Tanggal dalam "YYYY-MM-DD"; "berakhir" kosong = tanpa batas waktu.
export type NaskahFormValues = {
  mitraId: string
  jenis: JenisNaskah
  judul: string
  status: StatusNaskah
  nomorProdi: string
  nomorMitra: string
  tempatTtd: string
  tanggalTtd: string
  mulai: string
  berakhir: string
  ruangLingkup: string
  pembiayaan: string
  ttdProdi: string
  ttdMitra: string
  pjDosenId: string
  pjMitra: string
  indukId: string
  perpanjanganDariId: string
  bentukIds: string[]
  preview: string | null // path di Storage (bukan URL)
  catatanInternal: string
}

function emptyValues(mitraId: string): NaskahFormValues {
  return {
    mitraId,
    jenis: "MoU",
    judul: "",
    status: "Draft",
    nomorProdi: "",
    nomorMitra: "",
    tempatTtd: "",
    tanggalTtd: "",
    mulai: todayJakarta(),
    berakhir: "",
    ruangLingkup: "",
    pembiayaan: "",
    ttdProdi: "",
    ttdMitra: "",
    pjDosenId: "",
    pjMitra: "",
    indukId: "",
    perpanjanganDariId: "",
    bentukIds: [],
    preview: null,
    catatanInternal: "",
  }
}

function toFormValues(naskah: NaskahAdmin): NaskahFormValues {
  return {
    mitraId: naskah.mitraId,
    jenis: naskah.jenis,
    judul: naskah.judul,
    status: naskah.status,
    nomorProdi: naskah.nomorProdi ?? "",
    nomorMitra: naskah.nomorMitra ?? "",
    tempatTtd: naskah.tempatTtd ?? "",
    tanggalTtd: naskah.tanggalTtd ?? "",
    mulai: naskah.mulai,
    berakhir: naskah.berakhir ?? "",
    ruangLingkup: naskah.ruangLingkup ?? "",
    pembiayaan: naskah.pembiayaan ?? "",
    ttdProdi: naskah.ttdProdi ?? "",
    ttdMitra: naskah.ttdMitra ?? "",
    pjDosenId: naskah.pjDosen?.id ?? "",
    pjMitra: naskah.pjMitra ?? "",
    indukId: naskah.induk?.id ?? "",
    perpanjanganDariId: naskah.perpanjanganDari?.id ?? "",
    bentukIds: naskah.bentuk.map((b) => b.id),
    preview: naskah.previewPath,
    catatanInternal: naskah.catatanInternal ?? "",
  }
}

function tambahHari(isoDate: string, hari: number) {
  return new Date(Date.parse(`${isoDate}T00:00:00.000Z`) + hari * 86_400_000)
    .toISOString()
    .slice(0, 10)
}

/**
 * Tombol "Perpanjang": naskah baru yang terisi dari naskah lama dan menautkannya lewat
 * perpanjanganDariId. Nomor, tanggal tanda tangan, dan pratinjau SENGAJA dikosongkan
 * karena naskah perpanjangan adalah dokumen baru.
 */
function toPerpanjanganValues(asal: NaskahAdmin): NaskahFormValues {
  return {
    ...toFormValues(asal),
    status: "Draft",
    nomorProdi: "",
    nomorMitra: "",
    tanggalTtd: "",
    mulai: tambahHari(asal.berakhir ?? todayJakarta(), 1),
    berakhir: "",
    perpanjanganDariId: asal.id,
    preview: null,
    catatanInternal: "",
  }
}

function buildPayload(values: NaskahFormValues, preview: string | null) {
  return {
    mitraId: values.mitraId,
    jenis: values.jenis,
    judul: values.judul.trim(),
    status: values.status,
    nomorProdi: orNull(values.nomorProdi),
    nomorMitra: orNull(values.nomorMitra),
    tempatTtd: orNull(values.tempatTtd),
    tanggalTtd: values.tanggalTtd || null,
    mulai: values.mulai,
    berakhir: values.berakhir || null,
    ruangLingkup: orNull(values.ruangLingkup),
    pembiayaan: orNull(values.pembiayaan),
    ttdProdi: orNull(values.ttdProdi),
    ttdMitra: orNull(values.ttdMitra),
    pjDosenId: values.pjDosenId || null,
    pjMitra: orNull(values.pjMitra),
    indukId: values.indukId || null,
    perpanjanganDariId: values.perpanjanganDariId || null,
    bentukIds: values.bentukIds,
    preview,
    catatanInternal: orNull(values.catatanInternal),
  }
}

type Options = {
  /** Mengedit naskah yang ada. */
  initial?: NaskahAdmin
  /** Membuat naskah perpanjangan dari naskah ini. */
  perpanjangDari?: NaskahAdmin
  /** Mitra terpilih sejak awal (mis. tombol "Tambah naskah" dari halaman mitra). */
  mitraId?: string
  /**
   * Kalau diisi, dipanggil setelah naskah BARU berhasil dibuat -- menggantikan
   * redirect otomatis ke halaman edit. Dipakai wizard Tambah Naskah supaya bisa
   * lanjut mengunggah berkas yang direncanakan dulu sebelum pindah halaman.
   * Tidak berlaku saat mengedit (isEditing tetap redirect seperti biasa).
   */
  onCreated?: (naskah: NaskahAdmin) => void
}

export function useNaskahForm({ initial, perpanjangDari, mitraId = "", onCreated }: Options = {}) {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<NaskahFormValues>(() =>
    initial
      ? toFormValues(initial)
      : perpanjangDari
        ? toPerpanjanganValues(perpanjangDari)
        : emptyValues(mitraId),
  )
  const [previewUrl, setPreviewUrl] = useState<string | null>(initial?.preview ?? null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Gambar pratinjau yang dipilih tapi BELUM diunggah; upload baru terjadi saat submit.
  const pendingPreviewRef = useRef<File | null>(null)
  const objectUrlsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [])

  function setField<K extends keyof NaskahFormValues>(key: K, value: NaskahFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  /**
   * Mengganti mitra atau jenis bisa membuat induk lama tidak valid (induk harus milik
   * mitra yang sama dan berjenis tertentu), jadi pilihan induk direset.
   */
  function setMitraId(id: string) {
    setValues((prev) => ({ ...prev, mitraId: id, indukId: "", perpanjanganDariId: "" }))
  }
  function setJenis(jenis: JenisNaskah) {
    setValues((prev) => ({ ...prev, jenis, indukId: "" }))
  }

  /** Mengembalikan pesan error kalau file ditolak, null kalau diterima. */
  function setPreviewFile(file: File): string | null {
    if (!PREVIEW_ALLOWED_TYPES.includes(file.type)) {
      return "Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP."
    }
    if (file.size > PREVIEW_MAX_SIZE) return "Ukuran gambar terlalu besar. Maksimal 2 MB."

    const objectUrl = URL.createObjectURL(file)
    objectUrlsRef.current.add(objectUrl)
    pendingPreviewRef.current = file
    setPreviewUrl(objectUrl)
    return null
  }

  function removePreview() {
    pendingPreviewRef.current = null
    setPreviewUrl(null)
    setValues((prev) => ({ ...prev, preview: null }))
  }

  async function uploadPreview(file: File) {
    const body = new FormData()
    body.set("file", file)
    const result = await kerjaSamaFetch<{ path: string; url: string }>(
      `${KERJA_SAMA_API}/naskah/upload-preview`,
      { method: "POST", body },
    )
    if (!result.ok) throw new Error(result.message)
    return result.data
  }

  async function deleteUploadedPreview(path: string) {
    await kerjaSamaFetch(`${KERJA_SAMA_API}/naskah/upload-preview`, {
      method: "DELETE",
      json: { path },
    })
  }

  /** Mengembalikan true kalau berhasil tersimpan, false kalau gagal (error server/jaringan). */
  async function submit(): Promise<boolean> {
    if (isSubmitting) return false

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    let uploaded: { path: string; url: string } | null = null

    try {
      if (pendingPreviewRef.current) uploaded = await uploadPreview(pendingPreviewRef.current)

      const result = await kerjaSamaFetch<NaskahAdmin>(
        isEditing ? `${KERJA_SAMA_API}/naskah/${initial?.id}` : `${KERJA_SAMA_API}/naskah`,
        {
          method: isEditing ? "PATCH" : "POST",
          json: buildPayload(values, uploaded?.path ?? values.preview),
        },
      )

      if (!result.ok) {
        if (uploaded) await deleteUploadedPreview(uploaded.path)
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message)
        return false
      }

      pendingPreviewRef.current = null

      if (!isEditing && onCreated) {
        onCreated(result.data)
        return true
      }

      router.push(isEditing ? KERJA_SAMA_URL.naskah : `${KERJA_SAMA_URL.naskah}/${result.data.id}/edit`)
      router.refresh()
      return true
    } catch (error) {
      if (uploaded) await deleteUploadedPreview(uploaded.path)
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    values,
    setField,
    setMitraId,
    setJenis,
    previewUrl,
    setPreviewFile,
    removePreview,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  }
}