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