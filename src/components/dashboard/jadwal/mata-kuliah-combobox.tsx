"use client"

import { useEffect, useMemo, useState } from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox"
import type { KurikulumAdmin } from "@/types"

export type MataKuliahEntry = { kode: string; nama: string; semester: number; kurikulumNama: string }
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
 * Pola "Popup" di dokumentasi Base UI Combobox: kotak yang kelihatan pas
 * TERTUTUP itu ComboboxTrigger+ComboboxValue (sama persis prinsipnya kayak
 * SelectTrigger+SelectValue) -- ComboboxInput dipindah ke DALAM popup,
 * murni jadi kotak pencarian doang. Sebelumnya ComboboxInput salah dipakai
 * sebagai kotak tertutupnya juga, itu sumber bug label nggak sinkronnya.
 */
export function MataKuliahCombobox({ value, onValueChange, fallbackLabel, disabled }: MataKuliahComboboxProps) {
  const [entryById, setEntryById] = useState<Map<string, MataKuliahEntry>>(new Map())
  const [ids, setIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/dashboard/kurikulum", { credentials: "include", signal: controller.signal })
      .then((response) => response.json() as Promise<KurikulumListResponse>)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.success) {
          const map = new Map<string, MataKuliahEntry>()
          for (const kurikulum of result.data ?? []) {
            for (const mk of kurikulum.mataKuliah) {
              map.set(mk.id, { kode: mk.kode, nama: mk.nama, semester: mk.semester, kurikulumNama: kurikulum.nama })
            }
          }
          setEntryById(map)
          setIds([...map.keys()])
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

  const itemToStringValue = useMemo(
    () => (id: string) => {
      if (id === "") return ""
      const entry = entryById.get(id)
      return entry ? formatLabel(entry) : (fallbackLabel ?? id)
    },
    [entryById, fallbackLabel],
  )

  return (
    <Combobox
      items={ids}
      value={value}
      onValueChange={(next) => onValueChange(next ?? "")}
      itemToStringValue={itemToStringValue}
      disabled={disabled || isLoading}
    >
      <ComboboxTrigger className="flex h-9 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent px-3 text-sm">
        <span className="flex-1 truncate text-left">
          <ComboboxValue placeholder={isLoading ? "Memuat..." : "Pilih mata kuliah..."} />
        </span>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput placeholder="Cari kode/nama mata kuliah..." showTrigger={false} />
        <ComboboxEmpty>Mata kuliah tidak ditemukan.</ComboboxEmpty>
        <ComboboxList>
          {(id: string) => {
            const entry = entryById.get(id)
            return (
              <ComboboxItem key={id} value={id}>
                {entry ? formatLabel(entry) : id}
              </ComboboxItem>
            )
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}