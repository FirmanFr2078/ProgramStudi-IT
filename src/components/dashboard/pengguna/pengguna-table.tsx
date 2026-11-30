"use client"

import { useState } from "react"
import {
  KeyRoundIcon,
  PlusIcon,
  PowerIcon,
  PowerOffIcon,
  SearchIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react"
import { cn } from "cn"

import { PenggunaFormDialog } from "@/components/dashboard/pengguna/pengguna-form-dialog"
import { ResetPasswordDialog } from "@/components/dashboard/pengguna/reset-password-dialog"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { usePenggunaList } from "@/hooks/dashboard/pengguna/use-pengguna-list"
import { usePagination } from "@/hooks/use-pagination"
import { useTableFilter } from "@/hooks/use-table-filter"
import { getInitials } from "@/lib/initials"
import type { PenggunaAdmin } from "@/types"

type PenggunaTableProps = {
  /** Id akun yang sedang login -- dipakai nonaktifkan (bukan sembunyikan) aksi di baris diri sendiri. */
  currentUserId: string
}

const HEAD_BASE = "text-xs font-semibold tracking-wide text-muted-foreground uppercase"

/** "admin" -> "Admin". */
function formatRoleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1)
}

/** "2 hari lalu" / "Baru saja" / "Belum pernah" -- tanpa dependensi tambahan. */
function formatRelatif(iso: string | null): string {
  if (!iso) return "Belum pernah"

  const diffMs = Date.now() - new Date(iso).getTime()
  const diffMinutes = Math.round(diffMs / 60_000)
  if (diffMinutes < 1) return "Baru saja"
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`

  const diffHours = Math.round(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours} jam lalu`

  const diffDays = Math.round(diffHours / 24)
  if (diffDays < 30) return `${diffDays} hari lalu`

  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export function PenggunaTable({ currentUserId }: PenggunaTableProps) {
  const { data, isLoading, errorMessage, deletingId, togglingId, deletePengguna, toggleAktif, upsert } =
    usePenggunaList()
  const { query, setQuery, filtered } = useTableFilter({
    data,
    searchableFields: (item) => [item.nama, item.username, item.email],
  })
  const pagination = usePagination({ totalItems: filtered.length })
  const pageItems = filtered.slice(pagination.startIndex, pagination.endIndex)

  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<PenggunaAdmin | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PenggunaAdmin | null>(null)
  const [resetTarget, setResetTarget] = useState<PenggunaAdmin | null>(null)

  function openCreate() {
    setEditing(null)
    setDialogMode("create")
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deletePengguna(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama, username, atau email..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              pagination.reset()
            }}
            className="pl-8"
          />
        </div>
        <Button type="button" onClick={openCreate} className="ml-auto">
          <PlusIcon /> Tambah Pengguna
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card/40">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn(HEAD_BASE, "pl-6 text-center")}>Pengguna</TableHead>
              <TableHead className={cn(HEAD_BASE, "text-center")}>Email</TableHead>
              <TableHead className={cn(HEAD_BASE, "text-center")}>Role</TableHead>
              <TableHead className={cn(HEAD_BASE, "text-center")}>Status</TableHead>
              <TableHead className={cn(HEAD_BASE, "text-center")}>Login terakhir</TableHead>
              <TableHead className={cn(HEAD_BASE, "pr-6 text-center")}>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm whitespace-normal text-muted-foreground">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : pageItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm whitespace-normal text-muted-foreground">
                  {query ? "Tidak ada pengguna yang cocok dengan pencarian." : "Belum ada pengguna lain."}
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((item) => {
                const isSelf = item.id === currentUserId
                const selfTitle = "Tidak bisa dilakukan pada akun sendiri"

                return (
                  <TableRow key={item.id}>
                    <TableCell className="py-3 pl-6">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8 shrink-0">
                          {item.foto && <AvatarImage src={item.foto} alt={item.nama} />}
                          <AvatarFallback delay={item.foto ? 600 : 0} className="text-xs">
                            {getInitials(item.nama) || <UserRoundIcon className="size-3.5" />}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-medium">{item.nama}</p>
                            {isSelf && (
                              <Badge variant="outline" className="h-4 px-1.5 text-[10px] font-normal">
                                Kamu
                              </Badge>
                            )}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">@{item.username}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-center text-sm text-muted-foreground">{item.email}</TableCell>
                    <TableCell className="py-3 text-center">
                      <Badge variant="secondary">{formatRoleLabel(item.role)}</Badge>
                    </TableCell>
                    <TableCell className="py-3 text-center">
                      {item.isActive ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600">
                          Aktif
                        </Badge>
                      ) : (
                        <Badge variant="outline">Nonaktif</Badge>
                      )}
                    </TableCell>
                    <TableCell className="py-3 text-center text-sm text-muted-foreground">
                      {formatRelatif(item.lastLoginAt)}
                    </TableCell>
                    <TableCell className="py-3 pr-6">
                      <div className="flex justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={item.isActive ? `Nonaktifkan ${item.nama}` : `Aktifkan ${item.nama}`}
                          title={isSelf ? selfTitle : item.isActive ? "Nonaktifkan akun" : "Aktifkan akun"}
                          disabled={isSelf || togglingId === item.id}
                          onClick={() => toggleAktif(item)}
                        >
                          {item.isActive ? <PowerOffIcon /> : <PowerIcon />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Reset password ${item.nama}`}
                          title={isSelf ? selfTitle : "Reset password"}
                          disabled={isSelf}
                          onClick={() => setResetTarget(item)}
                        >
                          <KeyRoundIcon />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Hapus ${item.nama}`}
                          title={isSelf ? selfTitle : "Hapus pengguna"}
                          disabled={isSelf || deletingId === item.id}
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Halaman {pagination.page} dari {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={pagination.prevPage} disabled={pagination.page <= 1}>
              Sebelumnya
            </Button>
            <Button variant="outline" size="sm" onClick={pagination.nextPage} disabled={pagination.page >= pagination.totalPages}>
              Selanjutnya
            </Button>
          </div>
        </div>
      )}

      {dialogMode && (
        <PenggunaFormDialog
          key={editing?.id ?? "create"}
          open
          onOpenChange={(value) => {
            if (!value) setDialogMode(null)
          }}
          initial={dialogMode === "edit" ? (editing ?? undefined) : undefined}
          onSaved={(data) => {
            upsert(data)
            setDialogMode(null)
          }}
        />
      )}

      <ResetPasswordDialog open={Boolean(resetTarget)} onOpenChange={(value) => !value && setResetTarget(null)} target={resetTarget} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title={`Hapus pengguna "${deleteTarget?.nama ?? ""}"?`}
        description="Akun ini akan langsung kehilangan akses ke dashboard. Tindakan ini tidak bisa dibatalkan."
        onConfirm={confirmDelete}
        isLoading={deletingId === deleteTarget?.id}
      />
    </div>
  )
}