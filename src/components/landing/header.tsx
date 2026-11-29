"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDownIcon, SearchIcon } from "lucide-react"

import { MobileNav } from "@/components/landing/mobile-nav"
import { fallbackNavIcon, navIcons } from "@/config/nav-icons"
import { mainNav, siteConfig } from "@/config/site"
import { isItemActive, isPathActive } from "@/lib/nav"
import { cn } from "cn"

// Garis penanda dibuat selebar teks menu: lebar item dikurangi padding kiri-kanan (px-3 = 12px).
const INDICATOR_INSET = 12

export function Header() {
  const pathname = usePathname()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [hoverLabel, setHoverLabel] = useState<string | null>(null)

  const navRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef(new Map<string, HTMLElement>())

  const activeLabel = mainNav.find((item) => isItemActive(pathname, item))?.label ?? null

  // Garis mengikuti: menu yang sedang di-hover, lalu menu yang dropdown-nya terbuka,
  // lalu menu aktif (halaman yang sedang dibuka) sebagai posisi "pulang".
  const targetLabel = hoverLabel ?? openMenu ?? activeLabel

  // Pindahkan garis ke menu target lewat DOM langsung (tanpa setState),
  // supaya transisi CSS yang menganimasikan perpindahannya.
  const placeIndicator = useCallback(() => {
    const bar = barRef.current
    if (!bar) return

    const target = targetLabel ? itemRefs.current.get(targetLabel) : undefined
    if (!target || target.offsetWidth === 0) {
      bar.style.opacity = "0"
      return
    }

    bar.style.width = `${Math.max(target.offsetWidth - INDICATOR_INSET * 2, 0)}px`
    bar.style.transform = `translateX(${target.offsetLeft + INDICATOR_INSET}px)`
    bar.style.opacity = "1"
  }, [targetLabel])

  // Penempatan pertama tanpa transisi (supaya garis tidak meluncur dari kiri saat halaman dibuka),
  // lalu transisi diaktifkan untuk perpindahan berikutnya.
  useLayoutEffect(() => {
    const bar = barRef.current
    if (!bar) return
    placeIndicator()
    const frame = requestAnimationFrame(() => {
      bar.style.transition = ""
    })
    return () => cancelAnimationFrame(frame)
  }, [placeIndicator])

  // Hitung ulang kalau ukuran nav berubah (resize, nav baru muncul di breakpoint lg, font selesai dimuat).
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const observer = new ResizeObserver(() => placeIndicator())
    observer.observe(nav)
    document.fonts?.ready.then(() => placeIndicator())
    return () => observer.disconnect()
  }, [placeIndicator])

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener("mousedown", closeOnOutsideClick)
    return () => document.removeEventListener("mousedown", closeOnOutsideClick)
  }, [])

  const registerItem = (label: string) => (element: HTMLElement | null) => {
    if (element) itemRefs.current.set(label, element)
    else itemRefs.current.delete(label)
  }

  const searchActive = isPathActive(pathname, "/cari")

  return (
    <header className="sticky top-3 z-40 px-3 sm:top-4 sm:px-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border bg-background/60 pr-2 pl-4 shadow-lg shadow-black/30 backdrop-blur-xl">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground">
            &lt;/&gt;
          </span>
          <span className="font-heading text-lg font-extrabold">
            {siteConfig.name}
          </span>
        </Link>

        <nav
          ref={navRef}
          aria-label="Menu utama"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpenMenu(null)
          }}
          className="relative hidden h-full items-center gap-0.5 lg:flex"
        >
          {mainNav.map((item) => {
            const active = isItemActive(pathname, item)
            const open = openMenu === item.label
            const itemClass = cn(
              "flex items-center gap-1 rounded-full px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              active || open
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )

            if (item.children) {
              return (
                <div
                  key={item.label}
                  ref={registerItem(item.label)}
                  className="relative"
                  onMouseEnter={() => {
                    setHoverLabel(item.label)
                    setOpenMenu(item.label)
                  }}
                  onMouseLeave={() => {
                    setHoverLabel(null)
                    setOpenMenu(null)
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="menu"
                    onClick={() =>
                      setOpenMenu((current) => (current === item.label ? null : item.label))
                    }
                    onFocus={() => setOpenMenu(item.label)}
                    className={itemClass}
                  >
                    {item.label}
                    <ChevronDownIcon
                      className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
                      aria-hidden="true"
                    />
                  </button>

                  {open && (
                    // Pembungkus: posisi (tengah di bawah tombol) + lebar mengikuti isi (w-max).
                    // pt-3 menjembatani celah supaya hover tidak terputus. Animasi ada di <ul>
                    // karena -translate-x-1/2 pada pembungkus akan bentrok dengan animasi transform.
                    <div className="absolute top-full left-1/2 w-max -translate-x-1/2 pt-3">
                      <ul
                        role="menu"
                        className="flex min-w-44 origin-top flex-col gap-1 rounded-2xl border bg-popover p-2 shadow-lg shadow-black/30 animate-in fade-in-0 zoom-in-95 slide-in-from-top-1 duration-150"
                      >
                        {item.children.map((child, index) => {
                          const childActive = isPathActive(pathname, child.href)
                          const Icon = navIcons[child.href] ?? fallbackNavIcon
                          return (
                            <li key={child.href} role="none">
                              <Link
                                href={child.href}
                                role="menuitem"
                                aria-current={childActive ? "page" : undefined}
                                onClick={() => setOpenMenu(null)}
                                // item muncul berurutan (stagger) tiap kali dropdown dibuka
                                style={{
                                  animationDelay: `${index * 35}ms`,
                                  animationFillMode: "backwards",
                                }}
                                className={cn(
                                  "group/item flex items-center gap-3 rounded-xl py-1.5 pr-4 pl-1.5 text-sm whitespace-nowrap transition-colors animate-in fade-in-0 slide-in-from-left-2 duration-200 motion-reduce:animate-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                                  childActive
                                    ? "bg-lime/10 text-foreground ring-1 ring-lime/20 ring-inset"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                                )}
                              >
                                {/* ubin ikon: ikut warna aktif, bergoyang kecil saat hover */}
                                <span
                                  className={cn(
                                    "relative flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                                    childActive
                                      ? "bg-lime/15 text-lime"
                                      : "bg-foreground/5 text-muted-foreground group-hover/item:text-foreground",
                                  )}
                                >
                                  {childActive && (
                                    <span
                                      aria-hidden="true"
                                      className="absolute inset-0 animate-pulse rounded-lg bg-lime/25 [animation-iteration-count:3] motion-reduce:hidden"
                                    />
                                  )}
                                  <Icon
                                    aria-hidden="true"
                                    style={
                                      childActive
                                        ? {
                                            animationDelay: `${index * 35 + 120}ms`,
                                            animationFillMode: "backwards",
                                          }
                                        : undefined
                                    }
                                    className={cn(
                                      "relative size-4 transition-transform duration-200 group-hover/item:-rotate-6 group-hover/item:scale-110",
                                      childActive &&
                                        "animate-in zoom-in-50 duration-300 motion-reduce:animate-none",
                                    )}
                                  />
                                </span>
                                {child.label}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )
            }

            return item.href ? (
              <Link
                key={item.label}
                ref={registerItem(item.label)}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHoverLabel(item.label)}
                onMouseLeave={() => setHoverLabel(null)}
                className={itemClass}
              >
                {item.label}
              </Link>
            ) : null
          })}

          {/* garis penanda: mengikuti hover/dropdown terbuka, kembali ke menu aktif saat kursor pergi */}
          <span
            ref={barRef}
            aria-hidden="true"
            style={{ transition: "none" }}
            className="pointer-events-none absolute bottom-3 left-0 h-0.5 rounded-full bg-lime opacity-0 shadow-[0_0_10px_1px] shadow-lime/60 transition-[transform,width,opacity] duration-300 ease-out motion-reduce:transition-none"
          />
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs text-muted-foreground xl:flex"
            title="Total pengunjung"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-lime" />
            </span>
            {/* TODO: ganti angka statis ini dengan prop dari server component setelah penghitung kunjungan nyata tersedia. */}
            <span className="font-mono text-foreground">12.480</span>
            pengunjung
          </div>
          <Link
            href="/cari"
            aria-label="Cari"
            aria-current={searchActive ? "page" : undefined}
            className={cn(
              "flex size-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              searchActive
                ? "border-lime/50 text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <SearchIcon className="size-4" />
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  )
}