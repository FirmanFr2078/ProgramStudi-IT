"use client"

import { useState } from "react"
import { DicesIcon, EyeIcon, EyeOffIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FormField } from "@/components/dashboard/shared/form-field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { usePenggunaForm } from "@/hooks/dashboard/pengguna/use-pengguna-form"
import { ROLES } from "@/config/auth"
import type { PenggunaAdmin } from "@/types"

const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%"

function generatePassword(length = 14) {
  const bytes = new Uint32Array(length)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (n) => PASSWORD_CHARS[n % PASSWORD_CHARS.length]).join("")
}

/** "admin" -> "Admin". Dipakai juga di pengguna-table.tsx. */
function formatRoleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1)
}

async function salinKeClipboard(teks: string) {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    return false
  }
}

type PenggunaFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Diisi = mode edit. Kosong = mode tambah. */
  initial?: PenggunaAdmin
  onSaved: (data: PenggunaAdmin) => void
}

export function PenggunaFormDialog({ open, onOpenChange, initial, onSaved }: PenggunaFormDialogProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [justCopied, setJustCopied] = useState(false)

  const form = usePenggunaForm(initial, { onSuccess: onSaved })
  const isEditing = Boolean(initial)

  async function handleGeneratePassword() {
    const generated = generatePassword()
    form.setField("password", generated)
    setShowPassword(true)
    setJustCopied(await salinKeClipboard(generated))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-100">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Pengguna" : "Tambah Pengguna"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui data pengguna ini."
              : "Akun langsung aktif begitu dibuat. Beri tahu username & password ke orangnya secara langsung -- sistem ini tidak mengirim email undangan apa pun."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField label="Nama" htmlFor="pengguna-nama" required error={form.fieldErrors.nama?.[0]}>
            <Input
              id="pengguna-nama"
              value={form.values.nama}
              onChange={(event) => form.setField("nama", event.target.value)}
            />
          </FormField>

          {!isEditing && (
            <FormField
              label="Username"
              htmlFor="pengguna-username"
              required
              hint="Huruf kecil tanpa spasi. Tidak bisa diubah lagi setelah dibuat."
              error={form.fieldErrors.username?.[0]}
            >
              <Input
                id="pengguna-username"
                value={form.values.username}
                onChange={(event) => form.setField("username", event.target.value.toLowerCase())}
              />
            </FormField>
          )}

          <FormField label="Email" htmlFor="pengguna-email" required error={form.fieldErrors.email?.[0]}>
            <Input
              id="pengguna-email"
              type="email"
              value={form.values.email}
              onChange={(event) => form.setField("email", event.target.value)}
            />
          </FormField>

          {!isEditing && (
            <FormField label="Password awal" htmlFor="pengguna-password" required error={form.fieldErrors.password?.[0]}>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Input
                    id="pengguna-password"
                    type={showPassword ? "text" : "password"}
                    value={form.values.password}
                    onChange={(event) => {
                      form.setField("password", event.target.value)
                      setJustCopied(false)
                    }}
                    className="pr-8"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {showPassword ? <EyeOffIcon className="size-3.5" /> : <EyeIcon className="size-3.5" />}
                  </button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleGeneratePassword}
                  aria-label="Buat password otomatis"
                >
                  <DicesIcon />
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {justCopied
                  ? "Password dibuat otomatis & tersalin ke clipboard."
                  : "Minimal 8 karakter, atau klik dadu untuk membuat password acak."}
              </p>
            </FormField>
          )}

          <FormField label="Role" htmlFor="pengguna-role" required error={form.fieldErrors.role?.[0]}>
            <Select
              value={form.values.role}
              onValueChange={(value) => value && form.setField("role", value as typeof form.values.role)}
            >
              <SelectTrigger id="pengguna-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {formatRoleLabel(role)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <div className="flex items-center gap-2">
            <Checkbox
              id="pengguna-aktif"
              checked={form.values.isActive}
              onCheckedChange={(checked) => form.setField("isActive", checked === true)}
            />
            <Label htmlFor="pengguna-aktif" className="text-sm font-normal">
              Akun aktif (bisa login)
            </Label>
          </div>

          {form.errorMessage && <p className="text-sm text-destructive">{form.errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={form.isSubmitting}>
            Batal
          </Button>
          <Button type="button" onClick={() => form.submit()} disabled={form.isSubmitting}>
            {form.isSubmitting ? (
              "Menyimpan..."
            ) : isEditing ? (
              "Simpan perubahan"
            ) : (
              <>
                <PlusIcon /> Buat pengguna
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}