import { PageBreadcrumb } from "@/components/landing/page-breadcrumb"
import { Reveal } from "@/components/landing/reveal"

type LegacyCrumb = { label: string; href?: string }

/**
 * Kepala halaman untuk semua halaman biasa. Tiga lapis, masing-masing menjawab satu pertanyaan:
 *   1. Breadcrumb  -> "saya di mana?"   (otomatis dari menu, tidak diisi manual)
 *   2. Judul       -> "halaman apa ini?"
 *   3. Deskripsi   -> "isinya tentang apa?"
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
    // pt besar = jarak lega dari header melayang (header tampil sampai ±72px dari atas).
    <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-16">
      <PageBreadcrumb />

      <Reveal className="mt-6 sm:mt-8">
        <h1 className="max-w-3xl font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {description}
          </p>
        )}
      </Reveal>
    </section>
  )
}