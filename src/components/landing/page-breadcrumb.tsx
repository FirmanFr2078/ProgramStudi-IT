"use client"

import { Fragment } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { getBreadcrumbs } from "@/lib/nav"
import { cn } from "cn"

/**
 * Breadcrumb otomatis: dibaca dari alamat halaman + `mainNav`.
 * Untuk halaman detail, kirim judulnya lewat `current`.
 */
export function PageBreadcrumb({
  current,
  showHome = false,
  align = "start",
  className,
}: {
  current?: string
  showHome?: boolean
  align?: "start" | "center"
  className?: string
}) {
  const pathname = usePathname()
  const trail = getBreadcrumbs(pathname, current, { home: showHome })

  if (trail.length === 0) return null

  return (
    <Breadcrumb className={className}>
      {/* flex-nowrap: breadcrumb tidak boleh turun baris; judul panjang dipotong (truncate) */}
      <BreadcrumbList
        className={cn("flex-nowrap gap-2 text-[13px]", align === "center" && "justify-center")}
      >
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1
          return (
            <Fragment key={`${index}-${crumb.label}`}>
              <BreadcrumbItem className={isLast ? "min-w-0" : "shrink-0"}>
                {isLast ? (
                  <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink render={<Link href={crumb.href} />}>
                    {crumb.label}
                  </BreadcrumbLink>
                ) : (
                  <span>{crumb.label}</span>
                )}
              </BreadcrumbItem>
              {!isLast && (
                <BreadcrumbSeparator className="shrink-0 text-muted-foreground/40">
                  /
                </BreadcrumbSeparator>
              )}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}