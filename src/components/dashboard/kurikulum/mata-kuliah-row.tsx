"use client"

import { Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MataKuliahFormRow } from "@/hooks/dashboard/kurikulum/use-kurikulum-form"
import { JENIS_MATA_KULIAH, type JenisMataKuliah } from "@/types"

const ROW_GRID = "grid grid-cols-[96px_1fr_64px_112px_32px] items-center gap-2"

type MataKuliahRowProps = {
  row: MataKuliahFormRow
  onChange: (patch: Partial<MataKuliahFormRow>) => void
  onRemove: () => void
}

/** Satu baris mata kuliah yang bisa diedit langsung di tempat (inline), dipakai di dalam 1 tab semester. */
export function MataKuliahRow({ row, onChange, onRemove }: MataKuliahRowProps) {
  return (
    <div className={ROW_GRID}>
      <Input
        value={row.kode}
        onChange={(event) => onChange({ kode: event.target.value })}
        placeholder="Kode"
        className="h-8 text-sm"
        aria-label="Kode mata kuliah"
      />
      <Input
        value={row.nama}
        onChange={(event) => onChange({ nama: event.target.value })}
        placeholder="Nama mata kuliah"
        className="h-8 text-sm"
        aria-label="Nama mata kuliah"
      />
      <Input
        type="number"
        min={1}
        max={24}
        value={row.sks}
        onChange={(event) => onChange({ sks: Number(event.target.value) })}
        className="h-8 text-sm"
        aria-label="SKS"
      />
      <Select value={row.jenis} onValueChange={(value) => value && onChange({ jenis: value as JenisMataKuliah })}>
        <SelectTrigger className="h-8 w-full text-sm" aria-label="Jenis mata kuliah">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {JENIS_MATA_KULIAH.map((jenis) => (
            <SelectItem key={jenis} value={jenis}>
              {jenis}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Hapus baris mata kuliah ini"
        onClick={onRemove}
      >
        <Trash2Icon />
      </Button>
    </div>
  )
}