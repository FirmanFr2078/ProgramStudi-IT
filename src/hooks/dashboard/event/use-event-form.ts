"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"

import type { EventAdmin, EventInput, EventJadwalInput, KategoriEvent, StatusEvent } from "@/types"

// Baris jadwal di form butuh key stabil buat React (add/remove/reorder) yang
// TIDAK dikirim ke server -- server selalu replace total rundown tiap submit
// (lihat src/database/event.ts), jadi field `id` dari EventJadwalInput tidak dipakai di sini.
export type EventJadwalFormRow = Omit<EventJadwalInput, "id"> & { localKey: string }

export type EventFormValues = Omit<EventInput, "jadwal"> & { jadwal: EventJadwalFormRow[] }

type EventFormResponse = {
  success: boolean
  data?: EventAdmin
  message?: string
  errors?: Record<string, string[] | undefined>
}

type UploadResult = {
  success: boolean
  data?: { path: string; url: string }
  message?: string
}

function todayIso() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150)
}

function makeJadwalRow(): EventJadwalFormRow {
  return {
    localKey: crypto.randomUUID(),
    tanggal: null,
    jamMulai: "",
    jamSelesai: null,
    judul: "",
    pembicara: null,
    deskripsi: null,
    urutan: 0,
  }
}

const EMPTY_VALUES: EventFormValues = {
  slug: "",
  judul: "",
  ringkasan: "",
  konten: [""],
  kategori: "Seminar" as KategoriEvent,
  status: "Direncanakan" as StatusEvent,
  tanggalMulai: todayIso(),
  tanggalSelesai: null,
  lokasi: "",
  tautanDaftar: null,
  gambar: null,
  tampilPublik: false,
  unggulan: false,
  urutan: 0,
  jadwal: [],
}

export function useEventForm(initial?: EventAdmin) {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<EventFormValues>(
    initial
      ? {
          slug: initial.slug,
          judul: initial.judul,
          ringkasan: initial.ringkasan,
          konten: initial.konten,
          kategori: initial.kategori,
          status: initial.status,
          tanggalMulai: initial.tanggalMulai,
          tanggalSelesai: initial.tanggalSelesai,
          lokasi: initial.lokasi,
          tautanDaftar: initial.tautanDaftar,
          gambar: initial.gambarPath,
          tampilPublik: initial.tampilPublik,
          unggulan: initial.unggulan,
          urutan: initial.urutan,
          jadwal: initial.jadwal.map((item) => ({ ...item, localKey: crypto.randomUUID() })),
        }
      : EMPTY_VALUES,
  )
  const [coverPreview, setCoverPreview] = useState<string | null>(initial?.gambar ?? null)
  // Sama kayak kabar: slug dianggap final saat edit, ubah judul tidak diam-diam ganti slug/URL publik.
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Hanya 1 file pending mungkin: banner ("cover"). Tidak ada gambar di konten
  // (konten event cuma paragraf teks biasa), beda dari kabar yang punya blok gambar.
  const pendingUploadRef = useRef<File | null>(null)

  function setField<K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) {
    if (key === "slug") setSlugManuallyEdited(true)
    setValues((prev) => {
      const next = { ...prev, [key]: value }
      if (key === "judul" && !slugManuallyEdited) {
        next.slug = slugify(String(value))
      }
      return next
    })
  }

  function resetSlugFromTitle() {
    setSlugManuallyEdited(false)
    setValues((prev) => ({ ...prev, slug: slugify(prev.judul) }))
  }

  function setCoverFile(file: File) {
    if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview)
    pendingUploadRef.current = file
    setCoverPreview(URL.createObjectURL(file))
    // values.gambar SENGAJA tidak diisi di sini -- baru keisi path asli pas submit sukses
  }

  // ---------- konten (paragraf) ----------

  function setParagraf(index: number, text: string) {
    setValues((prev) => ({ ...prev, konten: prev.konten.map((p, i) => (i === index ? text : p)) }))
  }

  function addParagraf() {
    setValues((prev) => ({ ...prev, konten: [...prev.konten, ""] }))
  }

  function removeParagraf(index: number) {
    setValues((prev) => ({ ...prev, konten: prev.konten.filter((_, i) => i !== index) }))
  }

  // ---------- jadwal (rundown) ----------

  function addJadwal() {
    setValues((prev) => ({ ...prev, jadwal: [...prev.jadwal, makeJadwalRow()] }))
  }

  function updateJadwal(localKey: string, patch: Partial<EventJadwalFormRow>) {
    setValues((prev) => ({
      ...prev,
      jadwal: prev.jadwal.map((row) => (row.localKey === localKey ? { ...row, ...patch } : row)),
    }))
  }

  function removeJadwal(localKey: string) {
    setValues((prev) => ({ ...prev, jadwal: prev.jadwal.filter((row) => row.localKey !== localKey) }))
  }

  function moveJadwal(localKey: string, direction: -1 | 1) {
    setValues((prev) => {
      const index = prev.jadwal.findIndex((row) => row.localKey === localKey)
      const target = index + direction
      if (index < 0 || target < 0 || target >= prev.jadwal.length) return prev
      const jadwal = [...prev.jadwal]
      ;[jadwal[index], jadwal[target]] = [jadwal[target], jadwal[index]]
      return { ...prev, jadwal }
    })
  }

  // ---------- upload banner (2 tahap, sama pola dgn kabar/mitra) ----------

  async function uploadPendingFile(file: File): Promise<{ path: string; url: string }> {
    const body = new FormData()
    body.set("file", file)
    const response = await fetch("/api/dashboard/event/upload", {
      method: "POST",
      credentials: "include",
      body,
    })
    const result = (await response.json()) as UploadResult
    if (!response.ok || !result.success || !result.data) {
      throw new Error(result.message ?? "Gagal mengunggah banner.")
    }
    return result.data
  }

  async function deleteUploadedFile(path: string) {
    try {
      await fetch("/api/dashboard/event/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ path }),
      })
    } catch {
      // best-effort rollback -- gagal hapus gak perlu nge-block alur user
    }
  }

  async function submit() {
    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    let uploadedCover: { path: string; url: string } | null = null

    try {
      // 1) Upload banner dulu kalau ada file baru dipilih
      if (pendingUploadRef.current) {
        uploadedCover = await uploadPendingFile(pendingUploadRef.current)
      }

      // 2) Susun payload final -- urutan jadwal diisi otomatis dari posisi array,
      // localKey dibuang (bukan bagian dari EventInput yang dikirim ke server)
      const finalValues: EventInput = {
        ...values,
        gambar: uploadedCover?.path ?? values.gambar,
        konten: values.konten.map((p) => p.trim()).filter(Boolean),
        jadwal: values.jadwal.map((row, index) => ({
          tanggal: row.tanggal,
          jamMulai: row.jamMulai,
          jamSelesai: row.jamSelesai,
          judul: row.judul,
          pembicara: row.pembicara,
          deskripsi: row.deskripsi,
          urutan: index,
        })),
      }

      // 3) Baru simpan row Event ke database
      const url = isEditing ? `/api/dashboard/event/${initial?.id}` : "/api/dashboard/event"
      const method = isEditing ? "PATCH" : "POST"
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(finalValues),
      })
      const result = (await response.json()) as EventFormResponse

      if (!response.ok || !result.success) {
        if (uploadedCover) await deleteUploadedFile(uploadedCover.path)
        if (result.errors) setFieldErrors(result.errors)
        setErrorMessage(result.message ?? "Gagal menyimpan event.")
        return
      }

      pendingUploadRef.current = null
      router.push("/dashboard/event")
      router.refresh()
    } catch (error) {
      if (uploadedCover) await deleteUploadedFile(uploadedCover.path)
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    values,
    setField,
    resetSlugFromTitle,
    coverPreview,
    setCoverFile,
    setParagraf,
    addParagraf,
    removeParagraf,
    addJadwal,
    updateJadwal,
    removeJadwal,
    moveJadwal,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  }
}