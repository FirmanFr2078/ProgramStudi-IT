"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { CameraIcon, KeyRoundIcon, Loader2Icon, UserIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { FormField } from "@/components/dashboard/shared/form-field"
import { Input } from "@/components/ui/input"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { useAkunPassword } from "@/hooks/dashboard/akun/use-akun-password"
import { useAkunProfil } from "@/hooks/dashboard/akun/use-akun-profil"
import type { AkunSelf } from "@/types"

// Daftar menu di sidebar dalam dialog. Tinggal push item baru ke sini kalau
// nanti butuh menu lain (mis. "Sesi aktif").
const MENU = [
  { key: "profil", label: "Profil", icon: UserIcon },
  { key: "keamanan", label: "Keamanan", icon: KeyRoundIcon },
] as const

type MenuKey = (typeof MENU)[number]["key"]

type AkunDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AkunDialog({ open, onOpenChange }: AkunDialogProps) {
  const [active, setActive] = useState<MenuKey>("profil")
  const [self, setSelf] = useState<AkunSelf | null>(null)
  const [loadError, setLoadError] = useState(false)

  // isLoading sengaja DI-DERIVE, bukan state terpisah yang di-set(true) di
  // awal effect -- memanggil setState sinkron di body effect memicu
  // cascading render (react-hooks/set-state-in-effect). setSelf/setLoadError
  // di bawah tetap aman karena dipanggil di dalam callback async (.then/.catch),
  // bukan sinkron di body effect.
  const isLoading = open && !self && !loadError

  useEffect(() => {
    if (!open) return
    let cancelled = false

    fetch("/api/dashboard/akun", { credentials: "include" })
      .then((response) => response.json())
      .then((result: { success: boolean; data?: AkunSelf }) => {
        if (cancelled) return
        if (result.success && result.data) {
          setSelf(result.data)
        } else {
          setLoadError(true)
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })

    return () => {
      cancelled = true
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-175 md:max-h-130">
        <DialogTitle className="sr-only">Akun</DialogTitle>
        <DialogDescription className="sr-only">Kelola profil dan keamanan akunmu.</DialogDescription>
        <SidebarProvider className="items-start">
          <Sidebar collapsible="none" className="hidden w-48 md:flex">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {MENU.map((item) => (
                      <SidebarMenuItem key={item.key}>
                        <SidebarMenuButton isActive={active === item.key} onClick={() => setActive(item.key)}>
                          <item.icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <main className="flex max-h-130 min-h-105 flex-1 flex-col overflow-y-auto p-6">
            {loadError ? (
              <div className="flex flex-1 items-center justify-center text-sm text-destructive">
                Gagal memuat data akun. Coba tutup dan buka lagi.
              </div>
            ) : isLoading ? (
              <div className="flex flex-1 items-center justify-center text-muted-foreground">
                <Loader2Icon className="size-5 animate-spin" />
              </div>
            ) : self ? (
              active === "profil" ? (
                <ProfilPanel self={self} onSaved={setSelf} />
              ) : (
                <KeamananPanel />
              )
            ) : null}
          </main>
        </SidebarProvider>
      </DialogContent>
    </Dialog>
  )
}

function ProfilPanel({ self, onSaved }: { self: AkunSelf; onSaved: (data: AkunSelf) => void }) {
  const form = useAkunProfil(self, { onSuccess: onSaved })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fotoError, setFotoError] = useState<string | null>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    setFotoError(form.setFotoFile(file))
  }

  const initials = form.nama.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-heading text-base font-medium">Profil</h2>
        <p className="text-sm text-muted-foreground">Ubah nama tampilan dan foto profil akunmu.</p>
      </div>

      <div className="flex items-center gap-4">
        <Avatar size="lg" className="size-16">
          {form.fotoPreview && <AvatarImage src={form.fotoPreview} alt={form.nama} />}
          <AvatarFallback delay={form.fotoPreview ? 600 : 0} className="text-base">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <CameraIcon /> Ganti foto
            </Button>
            {form.fotoPreview && (
              <Button type="button" variant="ghost" size="sm" onClick={form.removeFoto}>
                Hapus
              </Button>
            )}
          </div>
          {fotoError && <p className="text-xs text-destructive">{fotoError}</p>}
          <p className="text-[11px] text-muted-foreground">JPG, PNG, atau WebP. Maks. 2 MB.</p>
        </div>
      </div>

      <FormField label="Nama" htmlFor="akun-nama" required error={form.fieldErrors.nama?.[0]}>
        <Input id="akun-nama" value={form.nama} onChange={(event) => form.setNama(event.target.value)} />
      </FormField>

      <FormField label="Username" htmlFor="akun-username" hint="Username tidak bisa diubah sendiri.">
        <Input id="akun-username" value={self.username} disabled />
      </FormField>

      <FormField label="Email" htmlFor="akun-email" hint="Hubungi admin lain untuk mengubah email.">
        <Input id="akun-email" value={self.email} disabled />
      </FormField>

      {form.errorMessage && <p className="text-sm text-destructive">{form.errorMessage}</p>}
      {form.successMessage && <p className="text-sm text-emerald-600">{form.successMessage}</p>}

      <div className="flex justify-end">
        <Button type="button" onClick={form.submit} disabled={form.isSubmitting}>
          {form.isSubmitting ? "Menyimpan..." : "Simpan perubahan"}
        </Button>
      </div>
    </div>
  )
}

function KeamananPanel() {
  const form = useAkunPassword()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-heading text-base font-medium">Keamanan</h2>
        <p className="text-sm text-muted-foreground">Ganti password akun. Sesi di perangkat lain akan otomatis keluar.</p>
      </div>

      <FormField label="Password lama" htmlFor="akun-password-lama" required error={form.fieldErrors.passwordLama?.[0]}>
        <Input id="akun-password-lama" type="password" value={form.passwordLama} onChange={(e) => form.setPasswordLama(e.target.value)} />
      </FormField>

      <FormField label="Password baru" htmlFor="akun-password-baru" required error={form.fieldErrors.passwordBaru?.[0]}>
        <Input id="akun-password-baru" type="password" value={form.passwordBaru} onChange={(e) => form.setPasswordBaru(e.target.value)} />
      </FormField>

      <FormField label="Konfirmasi password baru" htmlFor="akun-konfirmasi" required error={form.fieldErrors.konfirmasiPassword?.[0]}>
        <Input id="akun-konfirmasi" type="password" value={form.konfirmasiPassword} onChange={(e) => form.setKonfirmasiPassword(e.target.value)} />
      </FormField>

      {form.errorMessage && <p className="text-sm text-destructive">{form.errorMessage}</p>}
      {form.successMessage && <p className="text-sm text-emerald-600">{form.successMessage}</p>}

      <div className="flex justify-end">
        <Button type="button" onClick={form.submit} disabled={form.isSubmitting}>
          {form.isSubmitting ? "Menyimpan..." : "Ganti password"}
        </Button>
      </div>
    </div>
  )
}