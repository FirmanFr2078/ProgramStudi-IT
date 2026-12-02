import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requirePermissionPage } from "@/lib/auth";
import { getNaskahByIdAdmin } from "@/database/kerja-sama";
import { parseBigIntId, InvalidIdError } from "@/lib/ids";
import { NaskahForm } from "@/components/dashboard/kerja-sama/naskah/naskah-form";
import { LangkahDuaPanel } from "@/components/dashboard/kerja-sama/naskah/langkah-dua-panel";

export const metadata: Metadata = { title: "Edit Naskah" };

export default async function EditNaskahPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  await requirePermissionPage("kerja-sama:manage");
  const { id } = await params;
  const { baru } = await searchParams;

  let naskah;
  try {
    naskah = await getNaskahByIdAdmin(parseBigIntId(id));
  } catch (error) {
    if (error instanceof InvalidIdError) notFound();
    throw error;
  }
  if (!naskah) notFound();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1 pb-15">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {baru === "1" ? "Naskah Tersimpan" : "Edit Naskah"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {baru === "1" ? (
            <>&quot;{naskah.judul}&quot; berhasil dibuat. Lanjut isi berkas &amp; kode di bawah, atau lewati dulu.</>
          ) : (
            <>Perbarui data &quot;{naskah.judul}&quot;.</>
          )}
        </p>
      </header>

      {baru === "1" && <LangkahDuaPanel naskah={naskah} />}

      <NaskahForm initial={naskah} />
    </div>
  );
}