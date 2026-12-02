import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

import { requirePermissionPage } from "@/lib/auth";
import { getNaskahByIdAdmin } from "@/database/kerja-sama";
import { parseBigIntId, InvalidIdError } from "@/lib/ids";
import { NaskahForm } from "@/components/dashboard/kerja-sama/naskah/naskah-form";
import { BerkasPanel } from "@/components/dashboard/kerja-sama/shared/berkas-panel";
import { KodeUnduhPanel } from "@/components/dashboard/kerja-sama/naskah/kode-unduh-panel";

export const metadata: Metadata = { title: "Edit Naskah" };

export default async function EditNaskahPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermissionPage("kerja-sama:manage");
  const { id } = await params;

  let naskah;
  try {
    naskah = await getNaskahByIdAdmin(parseBigIntId(id));
  } catch (error) {
    if (error instanceof InvalidIdError) notFound();
    throw error;
  }
  if (!naskah) notFound();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-1">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Edit Naskah</h1>
        <p className="text-sm text-muted-foreground">
          Perbarui data &quot;{naskah.judul}&quot;.
        </p>
      </header>

      <NaskahForm initial={naskah} />

      <BerkasPanel
        target={{ induk: "naskah", id: naskah.id }}
        initial={naskah.berkas}
      />
      {naskah.bisaDiunduh && <KodeUnduhPanel naskahId={naskah.id} />}

      <div className="flex justify-end">
        <Link
          href={`/dashboard/kerja-sama/kegiatan/tambah?mitraId=${naskah.mitraId}&kerjaSamaId=${naskah.id}`}
          className="text-xs font-medium text-lime hover:underline"
        >
          + Tambah kegiatan untuk naskah ini
        </Link>
      </div>

      <BerkasPanel
        target={{ induk: "naskah", id: naskah.id }}
        initial={naskah.berkas}
      />
    </div>
  );
}
