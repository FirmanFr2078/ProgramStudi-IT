"use client";

import { useMemo, useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResourceList } from "@/components/dashboard/shared/resource-list";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";
import { useKategoriMitra } from "@/hooks/dashboard/kerja-sama/use-referensi";

import { MitraCard } from "./mitra-card";

const SEMUA = "Semua";

export function MitraListView() {
  const { data, isLoading, errorMessage, deletingId, deleteMitra } =
    useMitraList();
  const { data: kategoriList } = useKategoriMitra();
  const [kategoriId, setKategoriId] = useState<string>(SEMUA);

  const items = useMemo(() => {
    if (kategoriId === SEMUA) return data;
    return data.filter((item) => item.kategoriId === kategoriId);
  }, [data, kategoriId]);

  if (isLoading) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        Memuat data mitra...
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
        items={items}
        getItemId={(item) => item.id}
        searchPlaceholder="Cari nama atau ringkasan mitra..."
        searchFilter={(item, q) =>
          item.nama.toLowerCase().includes(q) ||
          (item.namaSingkat?.toLowerCase().includes(q) ?? false) ||
          item.ringkasan.toLowerCase().includes(q)
        }
        filterSlot={
          <Select
            value={kategoriId}
            onValueChange={(v) => setKategoriId(v ?? SEMUA)}
          >
            <SelectTrigger className="w-48">
              <SelectValue
                items={[
                  { value: SEMUA, label: "Semua kategori" },
                  ...kategoriList.map((k) => ({ value: k.id, label: k.nama })),
                ]}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SEMUA}>Semua kategori</SelectItem>
              {kategoriList.map((kategori) => (
                <SelectItem key={kategori.id} value={kategori.id}>
                  {kategori.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        addHref="/dashboard/kerja-sama/mitra/tambah"
        addLabel="Tambah Mitra"
        emptyMessage="Belum ada mitra kerja sama."
        gridClassName="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onDelete={async (item) => {
          await deleteMitra(item.id);
        }}
        getDeleteLabel={(item) => item.nama}
        renderCard={(item, { requestDelete }) => (
          <MitraCard
            mitra={item}
            onDelete={requestDelete}
            isDeleting={deletingId === item.id}
          />
        )}
      />
    </div>
  );
}
