"use client"

import { useMemo, type ReactNode } from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useTable, type ColumnDef, type Row, type RowSelectionState } from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { RisetAdmin } from "@/types"

import { penelitianTableFeatures, type PenelitianTableFeatures } from "./data-table-features"
import { RowDragHandleContext } from "./row-drag-handle"

// table-layout: fixed butuh lebar pasti di baris header buat kolom-kolom
// kecil (drag/checkbox/tahun/tampil/aksi) -- sisa ruangnya baru jatuh ke
// kolom yang nggak disebut di sini (Judul). Tanpa ini, browser melebarkan
// kolom sesuai isi terpanjang dan menimpa kolom sebelahnya.
const COLUMN_WIDTH: Record<string, string> = {
  drag: "w-9",
  select: "w-9",
  ketua: "w-48",
  tahun: "w-20",
  sumberDana: "w-40",
  tampilPublik: "w-24",
  actions: "w-12",
}

type PenelitianDataTableProps = {
  columns: ColumnDef<PenelitianTableFeatures, RisetAdmin>[]
  data: RisetAdmin[]
  rowSelection: RowSelectionState
  onRowSelectionChange: (next: RowSelectionState) => void
  onReorder: (newOrder: RisetAdmin[]) => void
  dragDisabled: boolean
}

export function PenelitianDataTable({
  columns,
  data,
  rowSelection,
  onRowSelectionChange,
  onReorder,
  dragDisabled,
}: PenelitianDataTableProps) {
  const table = useTable({
    features: penelitianTableFeatures,
    data,
    columns,
    getRowId: (row) => row.id,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === "function" ? updater(rowSelection) : updater
      onRowSelectionChange(next)
    },
    state: { rowSelection },
  })

  const dataIds = useMemo(() => data.map((item) => item.id), [data])

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = dataIds.indexOf(String(active.id))
    const newIndex = dataIds.indexOf(String(over.id))
    if (oldIndex === -1 || newIndex === -1) return

    onReorder(arrayMove(data, oldIndex, newIndex))
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={handleDragEnd}
      >
        <Table className="table-fixed">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className={COLUMN_WIDTH[header.column.id]}>
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <SortableContext items={dataIds} strategy={verticalListSortingStrategy} disabled={dragDisabled}>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <DraggableRow key={row.id} row={row}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </DraggableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-sm text-muted-foreground">
                    Belum ada data.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </SortableContext>
        </Table>
      </DndContext>
    </div>
  )
}

function DraggableRow({
  row,
  children,
}: {
  row: Row<PenelitianTableFeatures, RisetAdmin>
  children: ReactNode
}) {
  const { attributes, listeners, transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  })

  return (
    <RowDragHandleContext.Provider value={{ attributes, listeners }}>
      <TableRow
        ref={setNodeRef}
        data-state={row.getIsSelected() ? "selected" : undefined}
        style={{
          transform: CSS.Transform.toString(transform),
          transition,
          opacity: isDragging ? 0.85 : 1,
          position: "relative",
          zIndex: isDragging ? 1 : undefined,
        }}
      >
        {children}
      </TableRow>
    </RowDragHandleContext.Provider>
  )
}