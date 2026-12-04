"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

/**
 * Pager minimalis. Komponen ini TIDAK memutuskan kapan dirender -- itu
 * tanggung jawab pemanggilnya (KerjaSamaList cuma merender ini kalau
 * totalPages > 1), jadi di sini selalu diasumsikan memang perlu tampil.
 */
export function KerjaSamaPagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  const nomor = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Navigasi halaman">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeftIcon />
      </Button>

      {nomor.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? "page" : undefined}
          className={cn(
            "flex size-8 items-center justify-center rounded-lg text-sm font-medium transition-colors",
            n === page
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          {n}
        </button>
      ))}

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Halaman berikutnya"
      >
        <ChevronRightIcon />
      </Button>
    </nav>
  )
}