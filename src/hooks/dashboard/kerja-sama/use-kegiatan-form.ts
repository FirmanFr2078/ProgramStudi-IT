"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { BidangKerjaSama, KegiatanAdmin, StatusKegiatan } from "@/types"

import { KERJA_SAMA_API, KERJA_SAMA_URL, kerjaSamaFetch, orNull, type FieldErrors } from "./api"

export type KegiatanFormValues = {
  kerjaSamaId: string
  bidang: BidangKerjaSama
  bentukId: string
  judul: string
  uraian: string
  manfaat: string[]
  tanggalMulai: string
  tanggalSelesai: string
  jumlahPeserta: string
  status: StatusKegiatan
  tampilPublik: boolean
}

function emptyValues(kerjaSamaId: string): KegiatanFormValues {
  return {
    kerjaSamaId,
    bidang: "Pendidikan",
    bentukId: "",
    judul: "",
    uraian: "",
    manfaat: [],
    tanggalMulai: "",
    tanggalSelesai: "",
    jumlahPeserta: "",
    status: "Direncanakan",
    tampilPublik: false,
  }
}

function toFormValues(kegiatan: KegiatanAdmin): KegiatanFormValues {
  return {
    kerjaSamaId: kegiatan.kerjaSamaId,
    bidang: kegiatan.bidang,
    bentukId: kegiatan.bentuk?.id ?? "",
    judul: kegiatan.judul,
    uraian: kegiatan.uraian ?? "",
    manfaat: kegiatan.manfaat,
    tanggalMulai: kegiatan.tanggalMulai,
    tanggalSelesai: kegiatan.tanggalSelesai ?? "",
    jumlahPeserta: kegiatan.jumlahPeserta === null ? "" : String(kegiatan.jumlahPeserta),
    status: kegiatan.status,
    tampilPublik: kegiatan.tampilPublik,
  }
}

function buildPayload(values: KegiatanFormValues) {
  const peserta = values.jumlahPeserta.trim()
  return {
    kerjaSamaId: values.kerjaSamaId,
    bidang: values.bidang,
    bentukId: values.bentukId || null,
    judul: values.judul.trim(),
    uraian: orNull(values.uraian),
    manfaat: values.manfaat,
    tanggalMulai: values.tanggalMulai,
    tanggalSelesai: values.tanggalSelesai || null,
    jumlahPeserta: peserta === "" ? null : Number(peserta),
    status: values.status,
    tampilPublik: values.tampilPublik,
  }
}

type Options = {
  initial?: KegiatanAdmin
  /** Naskah terpilih sejak awal (mis. tombol "Tambah kegiatan" dari halaman naskah). */
  kerjaSamaId?: string
}

export function useKegiatanForm({ initial, kerjaSamaId = "" }: Options = {}) {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<KegiatanFormValues>(() =>
    initial ? toFormValues(initial) : emptyValues(kerjaSamaId),
  )
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof KegiatanFormValues>(key: K, value: KegiatanFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  /**
   * Bidang kegiatan HARUS sama dengan bidang bentuknya (server menolak kalau beda),
   * jadi memilih bentuk sekaligus mengisi bidang. null = bentuk dikosongkan.
   */
  function pilihBentuk(bentuk: { id: string; bidang: BidangKerjaSama } | null) {
    setValues((prev) => ({
      ...prev,
      bentukId: bentuk?.id ?? "",
      bidang: bentuk?.bidang ?? prev.bidang,
    }))
  }

  /** Mengganti bidang secara manual membuang bentuk yang sudah tidak cocok. */
  function setBidang(bidang: BidangKerjaSama) {
    setValues((prev) => ({ ...prev, bidang, bentukId: "" }))
  }

  async function submit() {
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    const result = await kerjaSamaFetch<KegiatanAdmin>(
      isEditing ? `${KERJA_SAMA_API}/kegiatan/${initial?.id}` : `${KERJA_SAMA_API}/kegiatan`,
      { method: isEditing ? "PATCH" : "POST", json: buildPayload(values) },
    )
    setIsSubmitting(false)

    if (!result.ok) {
      if (result.errors) setFieldErrors(result.errors)
      setErrorMessage(result.message)
      return
    }

    router.push(KERJA_SAMA_URL.kegiatan)
    router.refresh()
  }

  return {
    values,
    setField,
    pilihBentuk,
    setBidang,
    fieldErrors,
    isSubmitting,
    errorMessage,
    submit,
    isEditing,
  }
}