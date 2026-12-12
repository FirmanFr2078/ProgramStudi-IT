import { rowSelectionFeature, tableFeatures } from "@tanstack/react-table"

// Cuma butuh fitur pilih-baris (checkbox) -- urutan diatur manual lewat
// dnd-kit (bukan fitur bawaan tanstack), pencarian & kondisi kosong ditangani
// manual juga di data-table.tsx. Nggak daftarin fitur yang nggak kepakai,
// sesuai cara kerja v9 (fitur yang nggak didaftarkan di-tree-shake).
export const penelitianTableFeatures = tableFeatures({
  rowSelectionFeature,
})

export type PenelitianTableFeatures = typeof penelitianTableFeatures