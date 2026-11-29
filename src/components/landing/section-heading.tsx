import { cn } from "cn"

/**
 * Judul section di dalam halaman. Hanya dua lapis: judul + deskripsi (opsional).
 * Sengaja tanpa label kecil di atas judul, supaya tidak menggandakan breadcrumb
 * dan semua section di semua halaman terlihat seragam.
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
      <h2 className="font-heading text-2xl font-bold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}