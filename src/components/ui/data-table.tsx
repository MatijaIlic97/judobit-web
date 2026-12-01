"use client";
"use no memo";
/* eslint-disable react-hooks/incompatible-library */

import {
  ColumnDef,
  TableMeta,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  PaginationState,
  SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { ChevronLeft, ChevronRight } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Member } from "@/app/members/columns";
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  members?: Member[]
  /** Extra data for cells, readable as `table.options.meta`. */
  meta?: TableMeta<TData>
  /**
   * When given, each row becomes clickable and navigates to the returned href.
   * Must come from a client component — a function prop cannot cross the
   * server/client boundary.
   */
  rowHref?: (row: TData) => string
  /**
   * Render only this many rows at a time, with page controls below. Search
   * and sorting still cover every row. Without it, all rows are rendered.
   */
  pageSize?: number
}

export function DataTable<TData, TValue>({
  columns,
  data,
  members,
  meta,
  rowHref,
  pageSize,
}: DataTableProps<TData, TValue>) {
  const router = useRouter()
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')  // ✅ single search across all columns
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: pageSize ?? 0,
  })
  const paginated = pageSize !== undefined

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),  // ✅ enables filtering
    // sorting and search run first, so they cover every row, not just this page
    ...(paginated && {
      getPaginationRowModel: getPaginationRowModel(),
      onPaginationChange: setPagination,
      // new data after an edit/delete (router.refresh) keeps the current page
      autoResetPageIndex: false,
    }),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',  // ✅ case-insensitive search
    // available to cells as `table.options.meta`
    meta: { members, ...meta },
    state: {
      sorting,
      globalFilter,
      ...(paginated && { pagination }),
    },
  })

  // A delete that empties the last page moves back to the new last page.
  const pageCount = paginated ? table.getPageCount() : 1
  const lastPageIndex = Math.max(0, pageCount - 1)
  if (paginated && pagination.pageIndex > lastPageIndex) {
    setPagination(p => ({ ...p, pageIndex: lastPageIndex }))
  }
  const matchingRows = table.getFilteredRowModel().rows.length

  return (
    <div className="flex flex-col gap-4">
      {/* search bar */}
      <Input
        placeholder="Search members..."
        value={globalFilter}
        onChange={(e) => {
          setGlobalFilter(e.target.value)
          // a new search starts from the first page of its results
          if (paginated) setPagination(p => ({ ...p, pageIndex: 0 }))
        }}
        className="max-w-sm"
      />
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => {
                const href = rowHref?.(row.original)
                // Don't hijack clicks meant for a control inside the row.
                const isInteractiveTarget = (target: EventTarget | null) =>
                  target instanceof Element &&
                  target.closest('a, button, input, select, textarea, [role="button"]') !== null

                return (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={href ? "cursor-pointer" : undefined}
                  role={href ? "link" : undefined}
                  tabIndex={href ? 0 : undefined}
                  onClick={
                    href
                      ? (event) => {
                        if (isInteractiveTarget(event.target)) return
                        // Keep the usual new-tab modifiers working.
                        if (event.metaKey || event.ctrlKey) {
                          window.open(href, "_blank", "noopener")
                        } else {
                          router.push(href)
                        }
                      }
                      : undefined
                  }
                  onAuxClick={
                    href
                      ? (event) => {
                        if (event.button !== 1 || isInteractiveTarget(event.target)) return
                        event.preventDefault()
                        window.open(href, "_blank", "noopener")
                      }
                      : undefined
                  }
                  onKeyDown={
                    href
                      ? (event) => {
                        if (event.key !== "Enter" && event.key !== " ") return
                        if (isInteractiveTarget(event.target)) return
                        event.preventDefault()
                        router.push(href)
                      }
                      : undefined
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {paginated && pageCount > 1 && (
        <nav aria-label="Table pages" className="flex items-center justify-end gap-3">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft />
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums">
            Page {table.getState().pagination.pageIndex + 1} of {pageCount} · {matchingRows} members
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight />
          </Button>
        </nav>
      )}
    </div>
  )
}