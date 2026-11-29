import { mainNav } from "@/config/site"
import type { SiteNavItem } from "@/lan-types/site"

/** Apakah `pathname` sedang berada di halaman `href` (termasuk halaman detail di bawahnya). */
export function isPathActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Menu aktif kalau href-nya cocok, atau salah satu submenunya cocok. */
export function isItemActive(pathname: string, item: SiteNavItem) {
  if (item.href && isPathActive(pathname, item.href)) return true
  return item.children?.some((child) => isPathActive(pathname, child.href)) ?? false
}

export type Crumb = { label: string; href?: string }

/**
 * Susun breadcrumb otomatis dari `mainNav` dan alamat halaman, jadi tidak perlu
 * ditulis manual di tiap halaman:
 *   /profil/struktur-organisasi        ->  Profil / Struktur Organisasi
 *   /informasi/kabar/judul-berita      ->  Informasi / Kabar / {current}
 *
 * - `current`: judul halaman detail (dipakai hanya kalau alamatnya lebih dalam dari halaman menu).
 * - `home`: tambahkan "Beranda" di awal. Default mati karena logo di header sudah ke beranda.
 * Halaman yang tidak ada di menu (mis. /cari) menghasilkan daftar kosong.
 */
export function getBreadcrumbs(
  pathname: string,
  current?: string,
  options?: { home?: boolean },
): Crumb[] {
  const home: Crumb[] = options?.home ? [{ label: "Beranda", href: "/" }] : []

  for (const group of mainNav) {
    const page = group.children?.find((child) => isPathActive(pathname, child.href))
    if (!page) continue

    const isDetail = pathname !== page.href && pathname !== `${page.href}/`
    if (isDetail && current) {
      return [...home, { label: group.label }, { label: page.label, href: page.href }, { label: current }]
    }
    return [...home, { label: group.label }, { label: page.label }]
  }
  return []
}