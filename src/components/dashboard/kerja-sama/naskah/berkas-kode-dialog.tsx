"use client";

import { useState } from "react";
import { FileIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { NaskahAdmin } from "@/types";

import { BerkasKodeContent } from "./berkas-kode-content";

/** Tombol di kartu naskah (ikon + jumlah berkas) yang membuka dialog kelola berkas & kode. */
export function BerkasKodeButton({ naskah }: { naskah: NaskahAdmin }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 transition-colors hover:text-foreground"
      >
        <FileIcon className="size-3.5" /> {naskah.berkas.length}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Berkas &amp; Kode</DialogTitle>
          </DialogHeader>
          <p className="-mt-2 text-xs text-muted-foreground">Untuk naskah &quot;{naskah.judul}&quot;.</p>

          <BerkasKodeContent naskah={naskah} />

          <DialogFooter>
            <Button type="button" onClick={() => setOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}