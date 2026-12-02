"use client";

import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResourceList } from "@/components/dashboard/shared/resource-list";
import { useKegiatanList } from "@/hooks/dashboard/kerja-sama/use-kegiatan-list";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";

import { KegiatanCard } from "./kegiatan-card";

const SEMUA = "Semua";

export function KegiatanListView({ mitraIdAwal }: { mitraIdAwal?: string }) {
  const [mitraId, setMitraId] = useState<string>(mitraIdAwal ?? SEMUA);

  const { data, isLoading, errorMessage, deletingId, deleteKegiatan } =
    useKegiatanList({
      mitraId: mitraId === SEMUA ? undefined : mitraId,
    });
  const { data: mitraList } = useMitraList();

  if (isLoading) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        Memuat data kegiatan...
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <ResourceList
        items={data}
        getItemId={(item) => item.id}
        searchPlaceholder="Cari judul kegiatan..."
        searchFilter={(item, q) =>
          item.judul.toLowerCase().includes(q) ||
          item.mitraNama.toLowerCase().includes(q) ||
          item.naskahJudul.toLowerCase().includes(q)
        }
        filterSlot={
          <Select value={mitraId} onValueChange={(v) => setMitraId(v ?? SEMUA)}>
            <SelectTrigger className="w-52">
              <SelectValue
                items={[
                  { value: SEMUA, label: "Semua mitra" },
                  ...mitraList.map((m) => ({ value: m.id, label: m.nama })),
                ]}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SEMUA}>Semua mitra</SelectItem>
              {mitraList.map((mitra) => (
                <SelectItem key={mitra.id} value={mitra.id}>
                  {mitra.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        addHref={
          mitraId !== SEMUA
            ? `/dashboard/kerja-sama/kegiatan/tambah?mitraId=${mitraId}`
            : "/dashboard/kerja-sama/kegiatan/tambah"
        }
        addLabel="Tambah Kegiatan"
        emptyMessage="Belum ada kegiatan."
        gridClassName="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onDelete={async (item) => {
          await deleteKegiatan(item.id);
        }}
        getDeleteLabel={(item) => item.judul}
        renderCard={(item, { requestDelete }) => (
          <KegiatanCard
            kegiatan={item}
            onDelete={requestDelete}
            isDeleting={deletingId === item.id}
          />
        )}
      />
    </div>
  );
}
