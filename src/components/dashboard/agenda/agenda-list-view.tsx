"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAgendaList } from "@/hooks/dashboard/agenda/use-agenda-list";

import { AgendaCard, AgendaCardSkeleton } from "./agenda-card";

export function AgendaListView() {
  const { data, isLoading, errorMessage, deletingId, deleteAgenda } =
    useAgendaList();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (!confirmingId) return;
    const id = confirmingId;
    setConfirmingId(null);
    await deleteAgenda(id);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Agenda</h1>
          <p className="text-sm text-muted-foreground">
            Kelola seminar, workshop, lomba, dan agenda lain prodi.
          </p>
        </div>
        <Button
          render={<Link href="/dashboard/agenda/tambah" />}
          nativeButton={false}
        >
          <Plus className="size-4" /> Tambah Agenda
        </Button>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <AgendaCardSkeleton key={i} />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          Belum ada agenda. Klik &quot;Tambah Agenda&quot; untuk membuat yang
          pertama.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((agenda) => (
            <AgendaCard
              key={agenda.id}
              agenda={agenda}
              isDeleting={deletingId === agenda.id}
              onRequestDelete={setConfirmingId}
            />
          ))}
        </div>
      )}

      <AlertDialog
        open={confirmingId !== null}
        onOpenChange={(open) => !open && setConfirmingId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus agenda ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak bisa dibatalkan. Rundown dan banner yang
              terkait juga ikut terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
