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
      <Button type="button" variant="ghost" size="icon-xs" title="Kelola berkas & kode" onClick={() => setOpen(true)}>
        <FileIcon />
      </Button>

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