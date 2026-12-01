"use client"
import { useEffect, useRef, useState } from "react"
import { cn } from "cn"

export function Reveal({
  children,
  className,
  delay = 0,
  distance = 24,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  /** Jarak geser awal dalam piksel sebelum elemen "jatuh" ke posisi akhir. */
  distance?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Cek posisi awal di layar HP agar animasi langsung jalan dan tidak macet di opacity-0
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight) {
      setShown(true)
      return
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          obs.unobserve(el)
        }
      },
      { threshold: 0 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: shown ? `${delay}ms` : "0ms",
        transform: shown ? "translateY(0)" : `translateY(${distance}px)`,
      }}
      className={cn(
        "transition-all duration-700 ease-out",
        shown ? "opacity-100" : "opacity-0",
        className
      )}
    >
      {children}
    </div>
  )
}