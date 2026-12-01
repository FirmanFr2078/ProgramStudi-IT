import { PageBanner } from "@/components/landing/page-banner"
import { PageBreadcrumb } from "@/components/landing/page-breadcrumb"
import { Reveal } from "@/components/landing/reveal"
import { typography } from "@/components/landing/typography"
import { cn } from "cn"

type LegacyCrumb = { label: string; href?: string }

/**
 * Banner kepala halaman. Semua rata tengah (kecuali breadcrumb, rata kiri),
 * muncul bertahap: breadcrumb dulu, judul+deskripsi menyusul ~120ms kemudian.
 * Latar foto + glow-nya dari `public/banner/` (lihat page-banner.tsx).
 */
export function PageHeader({
  title,
  description,
}: {
  title: string
  description?: string
  /** @deprecated Diabaikan: breadcrumb kini otomatis. Hapus saja dari pemanggilan. */
  eyebrow?: string
  /** @deprecated Diabaikan: label di atas judul sudah dihapus. */
  showEyebrow?: boolean
  /** @deprecated Diabaikan: breadcrumb kini otomatis dari `mainNav`. */
  breadcrumbs?: LegacyCrumb[]
}) {
  return (
    <section className="relative isolate -mt-14 overflow-hidden">
      <PageBanner />

      <div className="mx-auto max-w-6xl px-4 pt-32 pb-20 text-center sm:px-6 sm:pt-36 sm:pb-28">
        <Reveal className="flex justify-start" distance={10}>
          <PageBreadcrumb />
        </Reveal>

        <Reveal className="mt-6 sm:mt-8" delay={120}>
          <h1 className={cn(typography.h1, "mx-auto max-w-4xl")}>{title}</h1>
          {description && (
            <p className={cn(typography.lead, "mx-auto mt-2 max-w-5xl sm:mt-3")}>
              {description}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  )
}