export type SiteNavLink = { label: string; href: string }

export type SiteNavItem = {
  label: string
  href?: string // untuk menu tanpa submenu
  children?: SiteNavLink[] // untuk menu dengan submenu
}