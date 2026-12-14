"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { JenisLuaran, PeranAnggota, RisetAdmin } from "@/types"

import { PENELITIAN_API, risetFetch, type FieldErrors } from "./api"

const TAHUN_SEKARANG = new Date().getFullYear()

// Bentuk anggota/luaran di sini SENGAJA beda dari tipe admin (RisetAdmin):
// peran/tautan dibiarkan "" (bukan null) selama masih diedit di form, biar
// gampang dipasang ke <Select>/<Input>. Konversi ke null terjadi di
// buildPayload() pas submit -- validasi "harus https://" dkk tetap dicek di
// server lewat risetInputSchema.
export type AnggotaFormItem = { nama: string; peran: PeranAnggota | "" }
export type LuaranFormItem = { jenis: JenisLuaran; tautan: string }

export type PenelitianFormValues = {
  judul: string
  publikasi: string
  indeksasi: string
  skema: string
  ketua: string
  anggota: AnggotaFormItem[]
  tahun: string
  sumberDana: string
  luaran: LuaranFormItem[]
  tampilPublik: boolean
}

const EMPTY_VALUES: PenelitianFormValues = {
  judul: "",
  publikasi: "",
  indeksasi: "",
  skema: "",
  ketua: "",
  anggota: [],
  tahun: String(TAHUN_SEKARANG),
  sumberDana: "",
  luaran: [],
  tampilPublik: false,
}

function toFormValues(item: RisetAdmin): PenelitianFormValues {
  return {
    judul: item.judul,
    publikasi: item.publikasi ?? "",
    indeksasi: item.indeksasi ?? "",
    skema: item.skema ?? "",
    ketua: item.ketua,
    anggota: item.anggota.map((a) => ({ nama: a.nama, peran: a.peran ?? "" })),
    tahun: String(item.tahun),
    sumberDana: item.sumberDana ?? "",
    luaran: item.luaran.map((l) => ({ jenis: l.jenis, tautan: l.tautan ?? "" })),
    tampilPublik: item.tampilPublik,
  }
}

function orNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function buildPayload(values: PenelitianFormValues) {
  return {
    judul: values.judul.trim(),
    publikasi: orNull(values.publikasi),
    indeksasi: orNull(values.indeksasi),
    skema: orNull(values.skema),
    ketua: values.ketua.trim(),
    anggota: values.anggota
      .map((item) => ({ nama: item.nama.trim(), peran: item.peran === "" ? null : item.peran }))
      .filter((item) => item.nama.length > 0),
    tahun: Number(values.tahun) || TAHUN_SEKARANG,
    sumberDana: orNull(values.sumberDana),
    luaran: values.luaran.map((item) => ({ jenis: item.jenis, tautan: item.tautan })),
    tampilPublik: values.tampilPublik,
  }
}

export function usePenelitianForm(initial?: RisetAdmin) {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [values, setValues] = useState<PenelitianFormValues>(
    initial ? toFormValues(initial) : EMPTY_VALUES,
  )
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function setField<K extends keyof PenelitianFormValues>(key: K, value: PenelitianFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function submit() {
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})

    const result = await risetFetch<RisetAdmin>(
      isEditing ? `${PENELITIAN_API}/${initial?.id}` : PENELITIAN_API,
      { method: isEditing ? "PATCH" : "POST", json: buildPayload(values) },
    )

    setIsSubmitting(false)

    if (!result.ok) {
      if (result.errors) setFieldErrors(result.errors)
      setErrorMessage(result.message)
      return
    }

    router.push("/dashboard/penelitian")
    router.refresh()
  }

  return { values, setField, fieldErrors, isSubmitting, errorMessage, submit, isEditing }
}