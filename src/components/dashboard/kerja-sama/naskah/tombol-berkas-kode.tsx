"use client";

import { useState } from "react";
import { FileIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { NaskahAdmin } from "@/types";

import { KelolaBerkasKode } from "./kelola-berkas-kode";

/** Tombol ikon di kartu naskah yang membuka dialog kelola berkas & kode untuk naskah itu. */
export function TombolBerkasKode({ naskah }: { naskah: NaskahAdmin }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="ghost" size="icon-xs" title="Kelola berkas & kode" onClick={() => setOpen(true)}>
        <FileIcon />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        {/* max-h-[90vh] + overflow-y-auto di sini cuma JARING PENGAMAN kalau suatu
            saat header/subjudul kepanjangan sampai lewat batas -- bukan mekanisme
            scroll utama. Scroll utama ada di dalam KelolaBerkasKode lewat ScrollArea
            yang punya max-height sendiri, jadi dalam kondisi normal baris ini
            nggak pernah ke-trigger. */}
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" initialFocus={false}>
          <DialogHeader>
            <DialogTitle>Berkas &amp; Kode</DialogTitle>
          </DialogHeader>
          <p className="-mt-2 text-xs text-muted-foreground">Untuk naskah &quot;{naskah.judul}&quot;.</p>

          <KelolaBerkasKode naskah={naskah} />
        </DialogContent>
      </Dialog>
    </>
  );
}