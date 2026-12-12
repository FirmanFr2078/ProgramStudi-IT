"use client"

import { createContext, useContext } from "react"
import type { useSortable } from "@dnd-kit/sortable"
import { GripVertical } from "lucide-react"

import { Button } from "@/components/ui/button"

type DragHandleContextValue = Pick<ReturnType<typeof useSortable>, "attributes" | "listeners">

/**
 * Diisi oleh baris pembungkus (DraggableRow di data-table.tsx) lewat Provider;
 * cell drag handle di columns.tsx baca attributes/listeners dari sini supaya
 * cuma ikon grip-nya yang jadi area drag, bukan seluruh baris.
 */
export const RowDragHandleContext = createContext<DragHandleContextValue | null>(null)

export function DragHandleCell({ disabled }: { disabled?: boolean }) {
  const context = useContext(RowDragHandleContext)

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={disabled || !context}
      className="size-7 cursor-grab touch-none text-muted-foreground disabled:cursor-not-allowed disabled:opacity-30"
      {...(context?.attributes ?? {})}
      {...(context?.listeners ?? {})}
    >
      <GripVertical className="size-4" />
      <span className="sr-only">Geser untuk ubah urutan</span>
    </Button>
  )
}