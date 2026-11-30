"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PenggunaAdmin } from "@/types"

type ResetPasswordDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: PenggunaAdmin | null
}

type ResetResponse = { success: boolean; data?: { password: string }; message?: string }

async function salinKeClipboard(teks: string) {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    return false
  }
}

/**
 * 2 tahap dalam satu dialog: konfirmasi dulu, lalu password baru ditampilkan
 * SEKALI setelah berhasil -- hanya hidup di state komponen ini, hilang begitu
 * dialog ditutup. AlertDialogAction di sini sengaja bukan tombol yang
 * auto-close (lihat ui/alert-dialog.tsx: AlertDialogAction = <Button> polos,
 * beda dari AlertDialogCancel yang dibungkus Close) -- jadi klik "Reset
 * password" bisa tetap membuka tahap kedua di dialog yang sama.
 */
export function ResetPasswordDialog({ open, onOpenChange, target }: ResetPasswordDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [password, setPassword] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  function handleOpenChange(value: boolean) {
    if (!value) {
      setPassword(null)
      setErrorMessage(null)
      setCopied(false)
    }
    onOpenChange(value)
  }

  async function handleConfirm() {
    if (!target) return
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/dashboard/pengguna/${target.id}/reset-password`, {
        method: "POST",
        credentials: "include",
      })
      const result = (await response.json()) as ResetResponse

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "Gagal mereset password.")
      }

      setPassword(result.data.password)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan saat mereset password.")
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCopy() {
    if (!password) return
    setCopied(await salinKeClipboard(password))
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        {password ? (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>Password baru untuk &quot;{target?.nama}&quot;</AlertDialogTitle>
              <AlertDialogDescription>
                Salin dan beri tahu password ini secara langsung ke orangnya. Password ini tidak bisa dilihat lagi
                setelah dialog ini ditutup.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="flex gap-1.5">
              <Input readOnly value={password} className="font-mono" />
              <Button type="button" variant="outline" size="icon" onClick={handleCopy} aria-label="Salin password">
                {copied ? <CheckIcon className="text-emerald-600" /> : <CopyIcon />}
              </Button>
            </div>

            <AlertDialogFooter>
              <AlertDialogAction onClick={() => handleOpenChange(false)}>Selesai</AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset password &quot;{target?.nama}&quot;?</AlertDialogTitle>
              <AlertDialogDescription>
                Password lama langsung tidak berlaku dan semua sesi login akun ini akan keluar. Password baru dibuat
                otomatis dan cuma ditampilkan sekali di langkah berikutnya.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirm} disabled={isSubmitting}>
                {isSubmitting ? "Mereset..." : "Reset password"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}