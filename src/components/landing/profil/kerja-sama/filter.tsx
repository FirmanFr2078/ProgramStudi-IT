"use client"

import { SearchIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function KerjaSamaToolbar({
  kategoris,
  active,
  onActiveChange,
  tahunList,
  tahun,
  onTahunChange,
  query,
  onQueryChange,
}: {
  kategoris: string[]
  active: string
  onActiveChange: (kategori: string) => void
  tahunList: number[]
  tahun: string
  onTahunChange: (tahun: string) => void
  query: string
  onQueryChange: (query: string) => void
}) {
  const opsiKategori = [
    { value: "Semua", label: "Semua kategori" },
    ...kategoris.map((k) => ({ value: k, label: k })),
  ]

  const opsiTahun = [
    { value: "Semua", label: "Semua tahun" },
    ...tahunList.map((t) => ({ value: String(t), label: String(t) })),
  ]

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative w-full sm:w-64">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Cari nama mitra..."
          className="pl-9"
          name="cari-mitra"
          autoComplete="off"
        />
      </div>

      <Select value={active} onValueChange={(v) => v && onActiveChange(v)}>
        <SelectTrigger className="w-44">
          <SelectValue placeholder="Semua kategori" items={opsiKategori} />
        </SelectTrigger>
        <SelectContent>
          {opsiKategori.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={tahun} onValueChange={(v) => v && onTahunChange(v)}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Semua tahun" items={opsiTahun} />
        </SelectTrigger>
        <SelectContent>
          {opsiTahun.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}