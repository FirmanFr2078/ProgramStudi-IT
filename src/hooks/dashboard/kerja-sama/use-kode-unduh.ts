"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { hitungStatusKode } from "@/lib/kerja-sama-kode"
import type { KodeUnduhAdmin, KodeUnduhBaru } from "@/types"

import { KERJA_SAMA_API, kerjaSamaFetch, type FieldErrors } from "./api"

/** Kode utuh yang baru dibuat. Hanya ada di memori halaman ini, tidak masuk daftar riwayat. */
export type KodeBaruTampil = { kode: string; peminta: string }

/** Seberapa sering riwayat diambil ulang dari server selama masih ada kode yang berjalan. */
const POLLING_BAWAAN_MS = 15_000

/** 492 detik -> "08:12". null -> "--:--". Untuk hitung mundur di badge status. */
export function formatSisaDetik(detik: number | null): string {
  if (detik === null) return "--:--"
  const menit = Math.floor(detik / 60)
  const sisa = detik % 60
  return `${String(menit).padStart(2, "0")}:${String(sisa).padStart(2, "0")}`
}

/** Salin teks ke clipboard. Mengembalikan false kalau browser menolak (mis. bukan HTTPS). */
export async function salinKeClipboard(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    return false
  }
}

type Options = {
  /**
   * Selang pengambilan ulang riwayat (milidetik). Perlu karena status kode berubah di
   * SISI PUBLIK (saat peminta mengunduh), bukan di halaman ini. Polling hanya jalan
   * selama ada kode "Aktif" / "Dalam Masa Unduh" dan tab sedang terlihat. 0 = nonaktif.
   */
  pollingMs?: number
}

export function useKodeUnduh(naskahId: string, { pollingMs = POLLING_BAWAAN_MS }: Options = {}) {
  const [data, setData] = useState<KodeUnduhAdmin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [kodeBaru, setKodeBaru] = useState<KodeBaruTampil | null>(null)
  const [sekarang, setSekarang] = useState(() => Date.now())

  // setState ada di dalam closure .then() -> aman dipanggil langsung dari efek mount.
  // `diam` tetap mengatur apakah error/isLoading ikut diupdate (dipakai untuk polling senyap).
  const muatInti = useCallback(
    (diam: boolean) => {
      return kerjaSamaFetch<KodeUnduhAdmin[]>(`${KERJA_SAMA_API}/naskah/${naskahId}/kode`).then(
        (result) => {
          if (result.ok) {
            setData(result.data)
            if (!diam) setErrorMessage(null)
          } else if (!diam) {
            setErrorMessage(result.message)
          }
          if (!diam) setIsLoading(false)
        },
      )
    },
    [naskahId],
  )

  // Dipicu dari luar efek (tombol refresh, polling via setInterval) -> boleh set
  // isLoading(true) sinkron.
  const muat = useCallback(
    (diam: boolean) => {
      if (!diam) setIsLoading(true)
      return muatInti(diam)
    },
    [muatInti],
  )

  const refresh = useCallback(() => muat(false), [muat])

  useEffect(() => {
    muatInti(false)
  }, [muatInti])

  // Detak 1 detik untuk hitung mundur, hanya selama ada kode di masa unduh.
  // Status dihitung ulang di browser dari tanggal, jadi hitung mundur 10 menit berjalan
  // tanpa menanyakan server tiap detik. Server tetap yang memutuskan sah-tidaknya kode
  // saat dipakai; ini hanya tampilan.
  const items = useMemo(
    () =>
      data.map((kode) => {
        const hitung = hitungStatusKode(
          {
            dipakaiPertamaPada: kode.dipakaiPertamaPada ? new Date(kode.dipakaiPertamaPada) : null,
            dicabutPada: kode.dicabutPada ? new Date(kode.dicabutPada) : null,
          },
          new Date(sekarang),
        )
        return { ...kode, status: hitung.status, sisaDetik: hitung.sisaDetik }
      }),
    [data, sekarang],
  )

  const adaMasaUnduh = items.some((kode) => kode.status === "Dalam Masa Unduh")
  const adaKodeBerjalan = items.some(
    (kode) => kode.status === "Aktif" || kode.status === "Dalam Masa Unduh",
  )

  useEffect(() => {
    if (!adaMasaUnduh) return
    const timer = setInterval(() => setSekarang(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [adaMasaUnduh])

  // Ambil ulang dari server berkala supaya perubahan dari sisi publik tampil
  // ("Aktif" -> "Dalam Masa Unduh" saat peminta mengunduh). Berhenti sendiri begitu
  // tidak ada lagi kode yang berjalan.
  useEffect(() => {
    if (!pollingMs || !adaKodeBerjalan) return
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") muat(true)
    }, pollingMs)
    return () => clearInterval(timer)
  }, [pollingMs, adaKodeBerjalan, muat])

  /** Membuat kode untuk satu peminta. Kode utuh ditampilkan SEKALI lewat `kodeBaru`. */
  async function buat(input: { peminta: string; catatan?: string }) {
    setIsSaving(true)
    setErrorMessage(null)
    setFieldErrors({})

    const result = await kerjaSamaFetch<KodeUnduhBaru>(
      `${KERJA_SAMA_API}/naskah/${naskahId}/kode`,
      {
        method: "POST",
        json: { peminta: input.peminta, catatan: input.catatan?.trim() || null },
      },
    )
    setIsSaving(false)

    if (!result.ok) {
      setErrorMessage(result.message)
      if (result.errors) setFieldErrors(result.errors)
      return false
    }

    // Pisahkan kode utuh dari baris riwayat supaya tidak tertinggal di state daftar.
    const { kode, ...riwayat } = result.data
    setKodeBaru({ kode, peminta: riwayat.peminta })
    setData((prev) => [riwayat, ...prev])
    setSekarang(Date.now())
    return true
  }

  /** Menutup kotak "kode baru". Setelah ini kode utuh tidak bisa ditampilkan lagi. */
  function tutupKodeBaru() {
    setKodeBaru(null)
  }

  async function cabut(id: string) {
    setErrorMessage(null)
    const result = await kerjaSamaFetch<KodeUnduhAdmin>(`${KERJA_SAMA_API}/kode/${id}/cabut`, {
      method: "POST",
    })
    if (!result.ok) {
      setErrorMessage(result.message)
      return false
    }
    setData((prev) => prev.map((item) => (item.id === id ? result.data : item)))
    return true
  }

  return {
    items,
    isLoading,
    isSaving,
    errorMessage,
    fieldErrors,
    kodeBaru,
    buat,
    tutupKodeBaru,
    cabut,
    refresh,
  }
}