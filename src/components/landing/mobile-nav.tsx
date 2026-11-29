"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { mainNav, siteConfig } from "@/config/site"
import { isItemActive, isPathActive } from "@/lib/nav"
import { cn } from "cn"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const close = () => setOpen(false)

  const linkClass = (active: boolean) =>
    cn(
      "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors",
      active
        ? "bg-accent text-foreground"
        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
    )

  const dot = (active: boolean) => (
    <span
      aria-hidden="true"
      className={cn("size-1.5 rounded-full bg-lime", active ? "opacity-100" : "opacity-0")}
    />
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Buka menu"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="right" className="theme-landing overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{siteConfig.name}</SheetTitle>
        </SheetHeader>
        <nav aria-label="Menu seluler" className="flex flex-col gap-5 px-4 pb-6">
          {mainNav.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              {item.children ? (
                <>
                  <p
                    className={cn(
                      "mb-1 font-mono text-xs tracking-wider uppercase",
                      isItemActive(pathname, item) ? "text-lime" : "text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </p>
                  {item.children.map((child) => {
                    const active = isPathActive(pathname, child.href)
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className={linkClass(active)}
                      >
                        {child.label}
                        {dot(active)}
                      </Link>
                    )
                  })}
                </>
              ) : (
                (() => {
                  const active = isItemActive(pathname, item)
                  return (
                    <Link
                      href={item.href ?? "#"}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={linkClass(active)}
                    >
                      {item.label}
                      {dot(active)}
                    </Link>
                  )
                })()
              )}
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}