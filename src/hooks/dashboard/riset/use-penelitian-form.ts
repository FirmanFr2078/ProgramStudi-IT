"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { RisetAdmin } from "@/types"

import { PENELITIAN_API, risetFetch, type FieldErrors } from "./api"

const TAHUN_SEKARANG = new Date().getFullYear()

// Semua isian berupa string/array supaya mudah dipasang ke <Input>.
// Konversi ke bentuk payload API ada di buildPayload().
export type PenelitianFormValues = {
  judul: string
  skema: string
  ketua: string
  anggota: string[]
  tahun: string
  sumberDana: string
  luaran: string[]
  tampilPublik: boolean
}

const EMPTY_VALUES: PenelitianFormValues = {
  judul: "",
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
    skema: item.skema,
    ketua: item.ketua,
    anggota: item.anggota,
    tahun: String(item.tahun),
    sumberDana: item.sumberDana,
    luaran: item.luaran,
    tampilPublik: item.tampilPublik,
  }
}

function buildPayload(values: PenelitianFormValues) {
  return {
    judul: values.judul.trim(),
    skema: values.skema.trim(),
    ketua: values.ketua.trim(),
    anggota: values.anggota.map((item) => item.trim()).filter(Boolean),
    tahun: Number(values.tahun) || TAHUN_SEKARANG,
    sumberDana: values.sumberDana.trim(),
    luaran: values.luaran.map((item) => item.trim()).filter(Boolean),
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