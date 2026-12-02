"use client";

import { useState } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/dashboard/shared/form-field";
import { useBentuk } from "@/hooks/dashboard/kerja-sama/use-referensi";
import { BIDANG_KERJA_SAMA, type BentukRef, type BidangKerjaSama } from "@/types";

type FormState = { nama: string; bidang: BidangKerjaSama; urutan: string; aktif: boolean };
const KOSONG: FormState = { nama: "", bidang: BIDANG_KERJA_SAMA[0], urutan: "0", aktif: true };

export function BentukManager() {
  const { data, isLoading, isSaving, errorMessage, fieldErrors, create, update, remove } = useBentuk();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BentukRef | null>(null);
  const [form, setForm] = useState<FormState>(KOSONG);

  function bukaTambah() {
    setEditing(null);
    setForm(KOSONG);
    setOpen(true);
  }

  function bukaEdit(item: BentukRef) {
    setEditing(item);
    setForm({ nama: item.nama, bidang: item.bidang, urutan: String(item.urutan), aktif: item.aktif });
    setOpen(true);
  }

  async function simpan() {
    const input = { nama: form.nama, bidang: form.bidang, urutan: Number(form.urutan) || 0, aktif: form.aktif };
    const ok = editing ? await update(editing.id, input) : await create(input);
    if (ok) setOpen(false);
  }

  async function hapus(item: BentukRef) {
    if (item.jumlahPemakai > 0) {
      alert(`Tidak bisa dihapus -- masih dipakai ${item.jumlahPemakai} naskah/kegiatan. Nonaktifkan saja.`);
      return;
    }
    if (!confirm(`Hapus bentuk "${item.nama}"?`)) return;
    await remove(item.id);
  }

  return (
    <section className="space-y-3 rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-sm font-semibold">Bentuk Kerja Sama</h2>
          <p className="text-xs text-muted-foreground">Mis. Pertukaran Dosen, Riset Bersama, PKL/Magang.</p>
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
      ) : data.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada bentuk kerja sama.</p>
      ) : (
        <div className="space-y-1.5">
          {data.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-sm font-medium">{item.nama}</span>
                <Badge variant="outline" className="shrink-0">{item.bidang}</Badge>
                {!item.aktif && <Badge variant="outline">Nonaktif</Badge>}
                <span className="shrink-0 text-xs text-muted-foreground">{item.jumlahPemakai} dipakai</span>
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
            <DialogTitle>{editing ? "Edit Bentuk Kerja Sama" : "Tambah Bentuk Kerja Sama"}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            {errorMessage && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errorMessage}
              </p>
            )}
            <FormField label="Nama" htmlFor="bentukNama" required error={fieldErrors.nama?.[0]}>
              <Input id="bentukNama" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </FormField>
            <FormField label="Bidang" htmlFor="bentukBidang" required error={fieldErrors.bidang?.[0]}>
              <Select value={form.bidang} onValueChange={(v) => v && setForm({ ...form, bidang: v as BidangKerjaSama })}>
                <SelectTrigger id="bentukBidang" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BIDANG_KERJA_SAMA.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Urutan" htmlFor="bentukUrutan" error={fieldErrors.urutan?.[0]}>
              <Input
                id="bentukUrutan"
                type="number"
                min={0}
                value={form.urutan}
                onChange={(e) => setForm({ ...form, urutan: e.target.value })}
              />
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.aktif} onCheckedChange={(v) => setForm({ ...form, aktif: v === true })} />
              Aktif (muncul sebagai opsi di form naskah/kegiatan)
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