"use client"

import { useEffect, useState } from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import type { KurikulumAdmin } from "@/types"

export type MataKuliahOption = {
  id: string
  kode: string
  nama: string
  semester: number
  kurikulumNama: string
}

type KurikulumListResponse = { success: boolean; data?: KurikulumAdmin[]; message?: string }

function toLabel(item: MataKuliahOption) {
  const inti = item.semester > 0 ? `${item.kode} \u2014 ${item.nama} (Smt ${item.semester})` : `${item.kode} \u2014 ${item.nama}`
  return item.kurikulumNama ? `${item.kurikulumNama} \u00b7 ${inti}` : inti
}

type MataKuliahComboboxProps = {
  value: MataKuliahOption | null
  onValueChange: (value: MataKuliahOption | null) => void
  disabled?: boolean
}

/**
 * Mata kuliah digabung dari SEMUA kurikulum sekaligus (bukan 1 kurikulum
 * saja) -- 1 periode akademik bisa punya kelas dari angkatan dengan
 * kurikulum berbeda. Nama kurikulum ditempel di label tiap baris.
 */
export function MataKuliahCombobox({ value, onValueChange, disabled }: MataKuliahComboboxProps) {
  const [options, setOptions] = useState<MataKuliahOption[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/dashboard/kurikulum", { credentials: "include", signal: controller.signal })
      .then((response) => response.json() as Promise<KurikulumListResponse>)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.success) {
          const flat = (result.data ?? []).flatMap((kurikulum) =>
            kurikulum.mataKuliah.map((mk) => ({
              id: mk.id,
              kode: mk.kode,
              nama: mk.nama,
              semester: mk.semester,
              kurikulumNama: kurikulum.nama,
            })),
          )
          setOptions(flat)
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error("[MATA_KULIAH_COMBOBOX]", error)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  return (
    <Combobox
      items={options}
      value={value}
      onValueChange={onValueChange}
      itemToStringValue={toLabel}
      disabled={disabled || isLoading}
    >
      <ComboboxInput placeholder={isLoading ? "Memuat mata kuliah..." : "Cari kode/nama mata kuliah..."} />
      <ComboboxContent>
        <ComboboxEmpty>Mata kuliah tidak ditemukan.</ComboboxEmpty>
        <ComboboxList>
          {(item: MataKuliahOption) => (
            <ComboboxItem key={item.id} value={item}>
              {toLabel(item)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}