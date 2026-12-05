"use client"

import { SearchIcon, SlidersHorizontalIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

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

  const adaFilterAktif = active !== "Semua" || tahun !== "Semua"

  return (
    <div className="flex flex-nowrap items-center gap-2 transition-all duration-200">
      <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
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

      {/* Filter versi lengkap (2 Select) -- tampil mulai breakpoint sm ke atas */}
      <div className="hidden shrink-0 items-center gap-2 sm:flex">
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

      {/* Filter versi kompak (1 ikon) -- cuma tampil di bawah sm */}
      <div className="shrink-0 sm:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Filter kerja sama"
                className="relative"
              />
            }
          >
            <SlidersHorizontalIcon className="size-4" />
            {adaFilterAktif && (
              <span
                className="absolute top-1 right-1 size-1.5 rounded-full bg-primary"
                aria-hidden="true"
              />
            )}
          </DropdownMenuTrigger>

          {/* w-56 (dari w-48) + text-xs di tiap item -- nama kategori yang
              panjang ("Dunia Usaha dan Industri") jadi lebih jarang ke-wrap
              2 baris, daftarnya jadi lebih pendek & ga keliatan "padet". */}
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuRadioGroup value={active} onValueChange={(v) => v && onActiveChange(v)}>
              <DropdownMenuLabel>Kategori</DropdownMenuLabel>
              {opsiKategori.map((o) => (
                <DropdownMenuRadioItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>

            <DropdownMenuSeparator />

            <DropdownMenuRadioGroup value={tahun} onValueChange={(v) => v && onTahunChange(v)}>
              <DropdownMenuLabel>Tahun</DropdownMenuLabel>
              {opsiTahun.map((o) => (
                <DropdownMenuRadioItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}