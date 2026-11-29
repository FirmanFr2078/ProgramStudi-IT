"use client"

import { useState } from "react"

import { BERKAS_MAX_SIZE, type BerkasAdmin, type JenisBerkas } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch } from "./api"

/**
 * Berkas menempel pada SATU induk: naskah (naskah asli, addendum) atau kegiatan
 * (bukti realisasi: laporan, dokumentasi, surat tugas, dst.).
 * File diunggah ke bucket PRIVAT; di sini hanya path-nya yang dipegang.
 */
export type BerkasTarget = { induk: "naskah" | "kegiatan"; id: string }

type Unggahan = { path: string; mime: string; ukuran: number }

export function useBerkas(target: BerkasTarget, initial: BerkasAdmin[]) {
  const [data, setData] = useState<BerkasAdmin[]>(initial)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const indukField = target.induk === "naskah" ? "kerjaSamaId" : "kegiatanId"

  async function hapusUnggahan(path: string) {
    // rollback best-effort; file yang sudah tercatat di database ditolak server (409)
    await kerjaSamaFetch(`${KERJA_SAMA_API}/berkas/upload`, { method: "DELETE", json: { path } })
  }

  async function simpanMetadata(payload: Record<string, unknown>) {
    const result = await kerjaSamaFetch<BerkasAdmin>(`${KERJA_SAMA_API}/berkas`, {
      method: "POST",
      json: { [indukField]: target.id, ...payload },
    })
    if (!result.ok) return result

    // Berkas utama baru menggantikan yang lama: hanya satu yang boleh utama.
    setData((prev) => [
      ...prev.map((b) => (result.data.utama ? { ...b, utama: false } : b)),
      result.data,
    ])
    return result
  }

  /** Unggah file lalu catat metadatanya. `utama` hanya berlaku untuk jenis "Naskah" pada naskah. */
  async function tambahFile(options: {
    file: File
    jenis: JenisBerkas
    label: string
    utama?: boolean
  }) {
    if (options.file.size > BERKAS_MAX_SIZE) {
      setErrorMessage(`Ukuran file terlalu besar. Maksimal ${BERKAS_MAX_SIZE / (1024 * 1024)} MB.`)
      return false
    }

    setIsSaving(true)
    setErrorMessage(null)

    let unggahan: Unggahan | null = null
    try {
      const body = new FormData()
      body.set("file", options.file)
      body.set("folder", target.induk)

      const upload = await kerjaSamaFetch<Unggahan>(`${KERJA_SAMA_API}/berkas/upload`, {
        method: "POST",
        body,
      })
      if (!upload.ok) throw new Error(upload.message)
      unggahan = upload.data

      const result = await simpanMetadata({
        jenis: options.jenis,
        label: options.label.trim() || options.file.name,
        path: unggahan.path,
        mime: unggahan.mime,
        ukuran: unggahan.ukuran,
        utama: options.utama ?? false,
      })
      if (!result.ok) {
        await hapusUnggahan(unggahan.path) // metadata gagal -> file yang baru diunggah dibuang
        throw new Error(result.message)
      }
      return true
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan.")
      return false
    } finally {
      setIsSaving(false)
    }
  }

  /** Berkas berupa tautan eksternal (https), mis. folder Google Drive. */
  async function tambahTautan(options: { tautan: string; jenis: JenisBerkas; label: string }) {
    setIsSaving(true)
    setErrorMessage(null)

    const result = await simpanMetadata({
      jenis: options.jenis,
      label: options.label.trim(),
      tautan: options.tautan.trim(),
    })
    setIsSaving(false)

    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    return true
  }

  async function hapus(id: string) {
    setErrorMessage(null)
    const result = await kerjaSamaFetch(`${KERJA_SAMA_API}/berkas/${id}`, { method: "DELETE" })
    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.filter((b) => b.id !== id))
    return true
  }

  /** Jadikan berkas ini yang diunduh lewat kode di landing. */
  async function jadikanUtama(id: string) {
    setErrorMessage(null)
    const result = await kerjaSamaFetch<BerkasAdmin>(`${KERJA_SAMA_API}/berkas/${id}/utama`, {
      method: "POST",
    })
    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.map((b) => ({ ...b, utama: b.id === id })))
    return true
  }

  /** Buka berkas di tab baru lewat URL sesaat (bucket privat tidak punya URL tetap). */
  async function buka(id: string) {
    setErrorMessage(null)
    const result = await kerjaSamaFetch<{ url: string }>(`${KERJA_SAMA_API}/berkas/${id}/unduh`)
    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    window.open(result.data.url, "_blank", "noopener,noreferrer")
    return true
  }

  return { data, isSaving, errorMessage, tambahFile, tambahTautan, hapus, jadikanUtama, buka }
}