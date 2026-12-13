import { columnVisibilityFeature, rowSelectionFeature, tableFeatures } from "@tanstack/react-table"

// columnVisibilityFeature didaftarkan walau kita nggak pakai UI toggle kolom --
// di v9, method row.getVisibleCells() butuh fitur ini terdaftar, bukan cuma
// kalau mau ada tombol "sembunyikan kolom".
export const penelitianTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowSelectionFeature,
})

export type PenelitianTableFeatures = typeof penelitianTableFeatures