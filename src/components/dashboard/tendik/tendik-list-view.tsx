"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { MailIcon, PencilIcon, PhoneIcon, PlusIcon, SearchIcon, Trash2Icon, UserIcon } from "lucide-react"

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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTendikList } from "@/hooks/dashboard/sdm/use-tendik-list"
import { getInitials } from "@/lib/initials"
import { UNIT_KERJA_OPTIONS, type TendikAdmin } from "@/types"

const SEMUA = "Semua"

function attributionText(item: TendikAdmin) {
  if (item.updatedBy) return `Diubah terakhir oleh ${item.updatedBy.nama}`
  if (item.createdBy) return `Dibuat oleh ${item.createdBy.nama}`
  return "Belum ada riwayat"
}

function attributionPerson(item: TendikAdmin) {
  return item.updatedBy ?? item.createdBy ?? null
}

export function TendikListView() {
  const { data, isLoading, errorMessage, deletingId, deleteTendik } = useTendikList()
  const [unitKerja, setUnitKerja] = useState<string>(SEMUA)
  const [query, setQuery] = useState("")
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.filter((item) => {
      if (unitKerja !== SEMUA && item.unitKerja !== unitKerja) return false
      if (!q) return true
      return (
        item.nama.toLowerCase().includes(q) ||
        item.jabatan.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
      )
    })
  }, [data, unitKerja, query])

  const confirmTarget = confirmId ? data.find((item) => item.id === confirmId) : null

  if (isLoading) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Memuat data...</p>
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-sm">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama, jabatan, atau email..."
              className="pl-9"
            />
          </div>
          <Select value={unitKerja} onValueChange={(value) => value && setUnitKerja(value)}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SEMUA}>Semua unit kerja</SelectItem>
              {UNIT_KERJA_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Link href="/dashboard/tendik/tambah" className={buttonVariants({ className: "shrink-0" })}>
          <PlusIcon /> Tambah Tendik
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {data.length === 0
            ? "Belum ada data tenaga kependidikan."
            : "Tidak ada data yang cocok dengan pencarian."}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const pengubah = attributionPerson(item)

            return (
            <Card key={item.id} size="sm" className="h-full gap-0">
              <div className="flex items-start gap-3 px-(--card-spacing) pt-1 pb-3">
                <Avatar className="size-14 shrink-0">
                  {item.foto && (
                    <AvatarImage src={item.foto} alt={`Foto ${item.nama}`} className="object-top" />
                  )}
                  <AvatarFallback className="font-bold">{getInitials(item.nama)}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-1 text-sm leading-snug font-semibold" title={item.nama}>
                    {item.nama}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{item.jabatan}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge variant="secondary">{item.unitKerja}</Badge>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-1 px-(--card-spacing) pb-3 text-xs text-muted-foreground">
                <p className="line-clamp-1">{item.lokasi}</p>
                <p className="flex items-center gap-1.5">
                  <MailIcon className="size-3 shrink-0" />
                  <span className="truncate">{item.email}</span>
                </p>
                {item.telepon && (
                  <p className="flex items-center gap-1.5">
                    <PhoneIcon className="size-3 shrink-0" />
                    <span className="truncate">{item.telepon}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t px-(--card-spacing) py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar className="size-5 shrink-0">
                    {pengubah?.foto && <AvatarImage src={pengubah.foto} alt={pengubah.nama} />}
                    <AvatarFallback className="text-[9px]">
                      {pengubah ? getInitials(pengubah.nama) : <UserIcon className="size-3" />}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate text-xs text-muted-foreground">{attributionText(item)}</span>
                </div>
                <div className="flex shrink-0 items-center">
                  <Link
                    href={`/dashboard/tendik/${item.id}/edit`}
                    aria-label={`Edit ${item.nama}`}
                    className={buttonVariants({ variant: "ghost", size: "icon-xs" })}
                  >
                    <PencilIcon />
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Hapus ${item.nama}`}
                    disabled={deletingId === item.id}
                    onClick={() => setConfirmId(item.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            </Card>
            )
          })}
        </div>
      )}

      <AlertDialog open={Boolean(confirmTarget)} onOpenChange={(open) => !open && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {confirmTarget?.nama ?? "data ini"}?</AlertDialogTitle>
            <AlertDialogDescription>
              Data yang sudah dihapus tidak bisa dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingId)}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmTarget) {
                  void deleteTendik(confirmTarget.id)
                  setConfirmId(null)
                }
              }}
              disabled={Boolean(deletingId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletingId ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}