import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requirePermissionPage } from "@/lib/auth";
import { getKegiatanByIdAdmin } from "@/database/kerja-sama";
import { parseBigIntId, InvalidIdError } from "@/lib/ids";
import { KegiatanForm } from "@/components/dashboard/kerja-sama/kegiatan/kegiatan-form";
import { BerkasPanel } from "@/components/dashboard/kerja-sama/shared/berkas-panel";

export const metadata: Metadata = { title: "Edit Kegiatan" };

export default async function EditKegiatanPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermissionPage("kerja-sama:manage");
  const { id } = await params;

  let kegiatan;
  try {
    kegiatan = await getKegiatanByIdAdmin(parseBigIntId(id));
  } catch (error) {
    if (error instanceof InvalidIdError) notFound();
    throw error;
  }
  if (!kegiatan) notFound();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Edit Kegiatan</h1>
        <p className="text-sm text-muted-foreground">Perbarui data &quot;{kegiatan.judul}&quot;.</p>
      </header>
      <KegiatanForm initial={kegiatan} />
      <BerkasPanel target={{ induk: "kegiatan", id: kegiatan.id }} initial={kegiatan.berkas} />
    </div>
  );
}