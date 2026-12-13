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
import type { DosenAdmin } from "@/types"

export type DosenOption = { id: string; nama: string }

type DosenListResponse = { success: boolean; data?: DosenAdmin[]; message?: string }

type DosenComboboxProps = {
  value: DosenOption | null
  onValueChange: (value: DosenOption | null) => void
  placeholder?: string
  disabled?: boolean
}

/**
 * Mandiri -- fetch sendiri daftar dosen HIDUP dari /api/dashboard/sdm/dosen
 * setiap kali komponen ini dipasang. Jadi kalau seorang dosen dihapus,
 * combobox manapun yang dibuka berikutnya otomatis nggak nampilin dia lagi
 * -- tanpa perlu refresh manual dari pemanggil.
 */
export function DosenCombobox({ value, onValueChange, placeholder, disabled }: DosenComboboxProps) {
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
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error("[DOSEN_COMBOBOX]", error)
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
      itemToStringValue={(item: DosenOption) => item.nama}
      disabled={disabled || isLoading}
    >
      <ComboboxInput placeholder={isLoading ? "Memuat daftar dosen..." : (placeholder ?? "Pilih dosen (opsional)")} />
      <ComboboxContent>
        <ComboboxEmpty>Dosen tidak ditemukan.</ComboboxEmpty>
        <ComboboxList>
          {(item: DosenOption) => (
            <ComboboxItem key={item.id} value={item}>
              {item.nama}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}