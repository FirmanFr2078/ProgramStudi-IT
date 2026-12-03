"use client";

import { useState } from "react";
import { FileIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
        <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden sm:max-w-lg" initialFocus={false}>
          <DialogHeader className="shrink-0">
            <DialogTitle>Berkas &amp; Kode</DialogTitle>
          </DialogHeader>
          <p className="-mt-2 shrink-0 text-xs text-muted-foreground">Untuk naskah &quot;{naskah.judul}&quot;.</p>

          <BerkasKodeContent naskah={naskah} />
        </DialogContent>
      </Dialog>
    </>
  );
}