"use client"

import Link from "next/link"
import { useState } from "react"
import { Plus } from "lucide-react"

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
import { Skeleton } from "@/components/ui/skeleton"
import { useEventList } from "@/hooks/dashboard/event/use-event-list"

import { EventCard } from "./event-card"

export function EventListView() {
  const { data, isLoading, errorMessage, deletingId, deleteEvent } = useEventList()
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  async function handleConfirmDelete() {
    if (!confirmingId) return
    const id = confirmingId
    setConfirmingId(null)
    await deleteEvent(id)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Acara</h1>
          <p className="text-sm text-muted-foreground">Kelola seminar, workshop, lomba, dan acara lain prodi.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/event/tambah">
            <Plus className="size-4" /> Tambah Event
          </Link>
        </Button>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          Belum ada event. Klik &quot;Tambah Event&quot; untuk membuat yang pertama.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isDeleting={deletingId === event.id}
              onRequestDelete={setConfirmingId}
            />
          ))}
        </div>
      )}

      <AlertDialog open={confirmingId !== null} onOpenChange={(open) => !open && setConfirmingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus event ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak bisa dibatalkan. Rundown acara dan banner yang terkait juga ikut terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}