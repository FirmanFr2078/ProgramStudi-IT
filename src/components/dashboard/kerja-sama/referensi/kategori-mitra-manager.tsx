"use client";

import { useState } from "react";
import { GripVerticalIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/dashboard/shared/form-field";
import { useKategoriMitra } from "@/hooks/dashboard/kerja-sama/use-referensi";
import type { KategoriMitraRef } from "@/types";

type FormState = { nama: string; aktif: boolean };
const KOSONG: FormState = { nama: "", aktif: true };

export function KategoriMitraManager() {
  const { data, isLoading, isSaving, errorMessage, fieldErrors, create, update, remove } =
    useKategoriMitra();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<KategoriMitraRef | null>(null);
  const [form, setForm] = useState<FormState>(KOSONG);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const urut = [...data].sort((a, b) => a.urutan - b.urutan);

  function bukaTambah() {
    setEditing(null);
    setForm(KOSONG);
    setOpen(true);
  }

  function bukaEdit(item: KategoriMitraRef) {
    setEditing(item);
    setForm({ nama: item.nama, aktif: item.aktif });
    setOpen(true);
  }

  async function simpan() {
    const input = editing
      ? { nama: form.nama, urutan: editing.urutan, aktif: form.aktif }
      : { nama: form.nama, urutan: urut.length, aktif: form.aktif };
    const ok = editing ? await update(editing.id, input) : await create(input);
    if (ok) setOpen(false);
  }

  async function hapus(item: KategoriMitraRef) {
    if (item.jumlahMitra > 0) {
      alert(`Tidak bisa dihapus -- masih dipakai ${item.jumlahMitra} mitra. Nonaktifkan saja.`);
      return;
    }
    if (!confirm(`Hapus kategori "${item.nama}"?`)) return;
    await remove(item.id);
  }

  async function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const next = [...urut];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    setDragIndex(null);
    for (let i = 0; i < next.length; i++) {
      if (next[i].urutan !== i) {
        await update(next[i].id, { nama: next[i].nama, urutan: i, aktif: next[i].aktif });
      }
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-sm font-semibold">Kategori Mitra</h2>
          <p className="text-xs text-muted-foreground">
            Mis. Perguruan Tinggi, Industri, Pemerintah. Geser ikon titik untuk mengatur urutan
            tampil di halaman publik.
          </p>
        </div>
        <Button type="button" size="sm" onClick={bukaTambah}>
          <PlusIcon className="size-3.5" /> Tambah
        </Button>
      </div>

      {errorMessage && !open && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Memuat...</p>
      ) : urut.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada kategori.</p>
      ) : (
        <div className="space-y-1.5">
          {urut.map((item, index) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(index)}
              className="flex items-center justify-between gap-2 rounded-lg border px-2 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <GripVerticalIcon className="size-4 shrink-0 cursor-grab text-muted-foreground/50 active:cursor-grabbing" />
                <span className="truncate text-sm font-medium">{item.nama}</span>
                {!item.aktif && <Badge variant="outline">Nonaktif</Badge>}
                <span className="shrink-0 text-xs text-muted-foreground">{item.jumlahMitra} mitra</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button type="button" variant="ghost" size="icon-xs" onClick={() => bukaEdit(item)}>
                  <PencilIcon />
                </Button>
                <Button type="button" variant="ghost" size="icon-xs" onClick={() => hapus(item)}>
                  <Trash2Icon />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Kategori" : "Tambah Kategori"}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            {errorMessage && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errorMessage}
              </p>
            )}
            <FormField label="Nama" htmlFor="kategoriNama" required error={fieldErrors.nama?.[0]}>
              <Input id="kategoriNama" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.aktif} onCheckedChange={(v) => setForm({ ...form, aktif: v === true })} />
              Aktif (muncul sebagai opsi di form mitra)
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="button" onClick={simpan} disabled={isSaving || !form.nama.trim()}>
              {isSaving ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}