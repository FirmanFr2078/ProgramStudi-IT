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
import type { DosenAdmin } from "@/types"

type DosenListResponse = { success: boolean; data?: DosenAdmin[]; message?: string }

type DosenComboboxProps = {
  value: string
  onValueChange: (id: string) => void
  fallbackLabel?: string | null
  disabled?: boolean
}

/** Pola sama dengan MataKuliahCombobox -- lihat catatan di file itu. */
export function DosenCombobox({ value, onValueChange, fallbackLabel, disabled }: DosenComboboxProps) {
  const [namaById, setNamaById] = useState<Map<string, string>>(new Map())
  const [ids, setIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/dashboard/sdm/dosen", { credentials: "include", signal: controller.signal })
      .then((response) => response.json() as Promise<DosenListResponse>)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.success) {
          const map = new Map((result.data ?? []).map((dosen) => [dosen.id, dosen.nama]))
          setNamaById(map)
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
    () => (id: string) => (id === "" ? "" : (namaById.get(id) ?? fallbackLabel ?? id)),
    [namaById, fallbackLabel],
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
          <ComboboxValue placeholder={isLoading ? "Memuat..." : "Pilih dosen (opsional)"} />
        </span>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput placeholder="Cari dosen terdaftar..." showTrigger={false} />
        <ComboboxEmpty>Dosen tidak ditemukan di daftar.</ComboboxEmpty>
        <ComboboxList>
          {(id: string) => (
            <ComboboxItem key={id} value={id}>
              {namaById.get(id) ?? id}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}