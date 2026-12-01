"use client";

import { useMemo } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { useBentuk } from "@/hooks/dashboard/kerja-sama/use-referensi";
import { BIDANG_KERJA_SAMA, type BentukRef } from "@/types";

type BentukChecklistProps = {
  value: string[];
  onChange: (next: string[]) => void;
};

export function BentukChecklist({ value, onChange }: BentukChecklistProps) {
  const { data, isLoading } = useBentuk();

  const grouped = useMemo(() => {
    const map = new Map<string, BentukRef[]>();
    for (const bidang of BIDANG_KERJA_SAMA) map.set(bidang, []);
    for (const item of data) map.get(item.bidang)?.push(item);
    return map;
  }, [data]);

  function toggle(id: string, checked: boolean) {
    onChange(checked ? [...value, id] : value.filter((v) => v !== id));
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Memuat bentuk kerja sama...</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {BIDANG_KERJA_SAMA.map((bidang) => {
        const items = grouped.get(bidang) ?? [];
        if (items.length === 0) return null;

        return (
          <div key={bidang} className="space-y-1.5 rounded-xl border p-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{bidang}</p>
            {items.map((item) => {
              const disabled = !item.aktif && !value.includes(item.id);
              return (
                <label key={item.id} className="flex items-center gap-2 py-0.5 text-sm has-disabled:opacity-50">
                  <Checkbox
                    checked={value.includes(item.id)}
                    disabled={disabled}
                    onCheckedChange={(checked) => toggle(item.id, checked === true)}
                  />
                  {item.nama}
                  {!item.aktif ? <span className="text-xs text-muted-foreground">(nonaktif)</span> : null}
                </label>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}