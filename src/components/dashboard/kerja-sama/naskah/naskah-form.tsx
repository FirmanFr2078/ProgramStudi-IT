"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { useNaskahForm } from "@/hooks/dashboard/kerja-sama/use-naskah-form";
import { useNaskahOpsi } from "@/hooks/dashboard/kerja-sama/use-naskah-opsi";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";
import { useDosenList } from "@/hooks/dashboard/sdm/use-dosen-list";
import type { NaskahAdmin } from "@/types";

import { NaskahFormFields } from "./naskah-form-fields";

/** Form edit naskah yang sudah ada -- langsung tersimpan begitu klik "Simpan Perubahan". */
export function NaskahForm({ initial }: { initial: NaskahAdmin }) {
  const form = useNaskahForm({ initial });
  const { values, errorMessage, isSubmitting, submit } = form;

  const { data: mitraList } = useMitraList();
  const { data: naskahOpsi } = useNaskahOpsi(values.mitraId);
  const { data: dosenList } = useDosenList();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex flex-col gap-6"
    >
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <NaskahFormFields form={form} initial={initial} mitraList={mitraList} naskahOpsi={naskahOpsi} dosenList={dosenList} />

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Batal akan membuang semua perubahan yang belum disimpan, termasuk gambar yang baru dipilih.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/dashboard/kerja-sama/naskah" className={buttonVariants({ variant: "outline" })}>
            Batal
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </div>
    </form>
  );
}