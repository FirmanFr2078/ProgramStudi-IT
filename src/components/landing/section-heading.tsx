import { typography } from "@/components/landing/typography"
import { cn } from "cn"

/**
 * Judul section di dalam halaman. Hanya dua lapis: judul + deskripsi (opsional).
 * Ukurannya diambil dari typography.ts, jadi sama di semua halaman.
 */
export function SectionHeading({
  title,
  description,
  className,
}: {
  title: string
  description?: string
  className?: string
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className={typography.h2}>{title}</h2>
      {description && <p className={cn(typography.body, "mt-3")}>{description}</p>}
    </div>
  )
}