"use client"

import { useEffect, useMemo, useState } from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  createComboboxItems,
} from "@/components/ui/combobox"
import type { KurikulumAdmin } from "@/types"

export type MataKuliahEntry = {
  id: string
  kode: string
  nama: string
  semester: number
  kurikulumNama: string
}
type KurikulumListResponse = { success: boolean; data?: KurikulumAdmin[]; message?: string }

function formatLabel(entry: MataKuliahEntry) {
  return `${entry.kurikulumNama} \u00b7 ${entry.kode} \u2014 ${entry.nama} (Smt ${entry.semester})`
}

type MataKuliahComboboxProps = {
  value: string
  onValueChange: (id: string) => void
  fallbackLabel?: string | null
  disabled?: boolean
}

/**
 * Mata kuliah digabung dari SEMUA kurikulum sekaligus (bukan 1 kurikulum
 * saja) -- 1 periode akademik bisa punya kelas dari angkatan dengan
 * kurikulum berbeda. Nama kurikulum ditempel di label tiap baris.
 *
 * Pakai createComboboxItems (= Combobox.createItems bawaan Base UI) supaya
 * label yang kelihatan di kotak otomatis ikut terformat -- bukan id mentah.
 */
export function MataKuliahCombobox({ value, onValueChange, fallbackLabel, disabled }: MataKuliahComboboxProps) {
  const [entries, setEntries] = useState<MataKuliahEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/dashboard/kurikulum", { credentials: "include", signal: controller.signal })
      .then((response) => response.json() as Promise<KurikulumListResponse>)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.success) {
          const flat: MataKuliahEntry[] = []
          for (const kurikulum of result.data ?? []) {
            for (const mk of kurikulum.mataKuliah) {
              flat.push({
                id: mk.id,
                kode: mk.kode,
                nama: mk.nama,
                semester: mk.semester,
                kurikulumNama: kurikulum.nama,
              })
            }
          }
          setEntries(flat)
        }
      })
      .catch(() => {
        // Diabaikan kalau akibat cleanup efek (controller.abort()).
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const items = useMemo(() => {
    const source =
      value && !entries.some((entry) => entry.id === value) && fallbackLabel
        ? [...entries, { id: value, kode: "", nama: fallbackLabel, semester: 0, kurikulumNama: "" }]
        : entries

    return createComboboxItems(source, {
      getValue: (entry: MataKuliahEntry) => entry.id,
      getLabel: (entry: MataKuliahEntry) => (entry.kode ? formatLabel(entry) : entry.nama),
    })
  }, [entries, value, fallbackLabel])

  return (
    <Combobox
      items={items}
      value={value || null}
      onValueChange={(next) => onValueChange((next as string | null) ?? "")}
      disabled={disabled || isLoading}
    >
      <ComboboxInput placeholder={isLoading ? "Memuat..." : "Cari kode/nama mata kuliah..."} />
      <ComboboxContent>
        <ComboboxEmpty>Mata kuliah tidak ditemukan.</ComboboxEmpty>
        <ComboboxList>
          {(entry: MataKuliahEntry) => (
            <ComboboxItem key={entry.id} value={entry.id}>
              {entry.kode ? formatLabel(entry) : entry.nama}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}