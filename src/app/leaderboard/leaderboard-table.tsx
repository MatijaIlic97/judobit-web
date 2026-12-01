'use client'

import { DataTable } from "@/components/ui/data-table"
import { columns, type LeaderboardEntry } from "./columns"

export function LeaderboardTable({ data }: { data: LeaderboardEntry[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      rowHref={(entry) => `/members/${entry.id}`}
      // 50 at a time; rank is the position in the full points-sorted list,
      // so page 2 starts at #51 and search keeps each member's real rank
      pageSize={50}
    />
  )
}
