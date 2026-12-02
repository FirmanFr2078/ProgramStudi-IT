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
import { useNaskahList } from "@/hooks/dashboard/kerja-sama/use-naskah-list";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";
import { JENIS_NASKAH, JENIS_NASKAH_LABEL } from "@/types";

import { NaskahCard } from "./naskah-card";

const SEMUA = "Semua";

export function NaskahListView({ mitraIdAwal }: { mitraIdAwal?: string }) {
  const [mitraId, setMitraId] = useState<string>(mitraIdAwal ?? SEMUA);
  const [jenis, setJenis] = useState<string>(SEMUA);

  const { data, isLoading, errorMessage, deletingId, deleteNaskah } =
    useNaskahList({
      mitraId: mitraId === SEMUA ? undefined : mitraId,
    });
  const { data: mitraList } = useMitraList();

  const items = useMemo(() => {
    if (jenis === SEMUA) return data;
    return data.filter((item) => item.jenis === jenis);
  }, [data, jenis]);

  if (isLoading) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        Memuat data naskah...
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
        searchPlaceholder="Cari judul atau nomor naskah..."
        searchFilter={(item, q) =>
          item.judul.toLowerCase().includes(q) ||
          (item.nomorProdi?.toLowerCase().includes(q) ?? false) ||
          item.mitraNama.toLowerCase().includes(q)
        }
        filterSlot={
          <div className="flex flex-wrap gap-2">
            <Select
              value={mitraId}
              onValueChange={(v) => setMitraId(v ?? SEMUA)}
            >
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

            <Select value={jenis} onValueChange={(v) => setJenis(v ?? SEMUA)}>
              <SelectTrigger className="w-44">
                <SelectValue
                  items={[
                    { value: SEMUA, label: "Semua jenis" },
                    ...JENIS_NASKAH.map((item) => ({
                      value: item,
                      label: JENIS_NASKAH_LABEL[item],
                    })),
                  ]}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SEMUA}>Semua jenis</SelectItem>
                {JENIS_NASKAH.map((item) => (
                  <SelectItem key={item} value={item}>
                    {JENIS_NASKAH_LABEL[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
        addHref={
          mitraId !== SEMUA
            ? `/dashboard/kerja-sama/naskah/tambah?mitraId=${mitraId}`
            : "/dashboard/kerja-sama/naskah/tambah"
        }
        addLabel="Tambah Naskah"
        emptyMessage="Belum ada naskah."
        gridClassName="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onDelete={async (item) => {
          await deleteNaskah(item.id);
        }}
        getDeleteLabel={(item) => item.judul}
        renderCard={(item, { requestDelete }) => (
          <NaskahCard
            naskah={item}
            onDelete={requestDelete}
            isDeleting={deletingId === item.id}
          />
        )}
      />
    </div>
  );
}
