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
import type { DosenAdmin } from "@/types"

type DosenOption = { id: string; nama: string }
type DosenListResponse = { success: boolean; data?: DosenAdmin[]; message?: string }

type DosenComboboxProps = {
  value: string
  onValueChange: (id: string) => void
  fallbackLabel?: string | null
  disabled?: boolean
}

/** Pola sama dengan MataKuliahCombobox -- lihat catatan di file itu. */
export function DosenCombobox({ value, onValueChange, fallbackLabel, disabled }: DosenComboboxProps) {
  const [options, setOptions] = useState<DosenOption[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/dashboard/sdm/dosen", { credentials: "include", signal: controller.signal })
      .then((response) => response.json() as Promise<DosenListResponse>)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.success) {
          setOptions((result.data ?? []).map((dosen) => ({ id: dosen.id, nama: dosen.nama })))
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

  // Kalau dosen yang lagi kepilih (data lama pas edit) belum ada di hasil
  // fetch -- mis. masih loading -- tempel sementara pakai fallbackLabel
  // biar kotaknya nggak sempat nampilin id mentah.
  const items = useMemo(() => {
    const source =
      value && !options.some((option) => option.id === value) && fallbackLabel
        ? [...options, { id: value, nama: fallbackLabel }]
        : options

    return createComboboxItems(source, {
      getValue: (option: DosenOption) => option.id,
      getLabel: (option: DosenOption) => option.nama,
    })
  }, [options, value, fallbackLabel])

  return (
    <Combobox
      items={items}
      value={value || null}
      onValueChange={(next) => onValueChange((next as string | null) ?? "")}
      disabled={disabled || isLoading}
    >
      <ComboboxInput placeholder={isLoading ? "Memuat..." : "Pilih dosen (opsional)"} />
      <ComboboxContent>
        <ComboboxEmpty>Dosen tidak ditemukan di daftar.</ComboboxEmpty>
        <ComboboxList>
          {(option: DosenOption) => (
            <ComboboxItem key={option.id} value={option.id}>
              {option.nama}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}