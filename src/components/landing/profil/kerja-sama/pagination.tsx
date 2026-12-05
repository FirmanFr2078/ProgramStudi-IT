"use client"

import type { MouseEvent } from "react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

/** Hitung nomor halaman yang ditampilkan: selalu 1 & halaman terakhir,
 *  current -1/current/current+1 di tengah, sisanya "..." (ellipsis). */
function getPaginationRange(page: number, totalPages: number): (number | "ellipsis")[] {
  const delta = 1
  const range: (number | "ellipsis")[] = [1]
  const left = Math.max(2, page - delta)
  const right = Math.min(totalPages - 1, page + delta)

  if (left > 2) range.push("ellipsis")
  for (let i = left; i <= right; i++) range.push(i)
  if (right < totalPages - 1) range.push("ellipsis")
  if (totalPages > 1) range.push(totalPages)

  return range
}

/**
 * Pager pakai komponen Pagination resmi dari @/components/ui/pagination
 * (shadcn) -- BUKAN styling manual lagi.
 *
 * PENTING: file @/components/ui/pagination.tsx HARUS sudah di-install dulu
 * lewat `pnpm dlx shadcn@latest add pagination` sebelum file ini dipakai,
 * kalau belum importnya bakal gagal resolve.
 *
 * Dipakai TANPA routing (paging-nya client-state di KerjaSamaList), jadi
 * tiap link pakai href="#" + preventDefault, bukan navigasi beneran.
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
  const rentang = getPaginationRange(page, totalPages)

  function kirim(e: MouseEvent, tujuan: number) {
    e.preventDefault()
    if (tujuan !== page && tujuan >= 1 && tujuan <= totalPages) onChange(tujuan)
  }

  return (
    <div className="flex justify-center">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={page <= 1}
              className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
              onClick={(e) => kirim(e, page - 1)}
            />
          </PaginationItem>

          {rentang.map((item, i) =>
            item === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${i}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <PaginationLink
                  href="#"
                  isActive={item === page}
                  onClick={(e) => kirim(e, item)}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            ),
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={page >= totalPages}
              className={page >= totalPages ? "pointer-events-none opacity-50" : undefined}
              onClick={(e) => kirim(e, page + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}