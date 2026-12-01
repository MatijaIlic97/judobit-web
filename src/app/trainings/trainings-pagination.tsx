// app/trainings/trainings-pagination.tsx
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const ARROW_CLASS =
  "flex size-8 shrink-0 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
const DISABLED_CLASS = "pointer-events-none opacity-40"

function PageArrow({
  page,
  disabled,
  label,
  children,
}: {
  page: number
  disabled: boolean
  label: string
  children: React.ReactNode
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={label} className={cn(ARROW_CLASS, DISABLED_CLASS)}>
        {children}
      </span>
    )
  }
  return (
    <Link href={`/trainings?page=${page}`} aria-label={label} title={label} className={ARROW_CLASS}>
      {children}
    </Link>
  )
}

export function TrainingsPagination({
  page,
  totalPages,
  total,
}: {
  page: number
  totalPages: number
  total: number
}) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Trainings pages" className="mt-4 flex items-center justify-end gap-3">
      <PageArrow page={page - 1} disabled={page <= 1} label="Previous page">
        <ChevronLeft className="size-4" />
      </PageArrow>
      <span className="text-sm text-muted-foreground tabular-nums">
        Page {page} of {totalPages} · {total} trainings
      </span>
      <PageArrow page={page + 1} disabled={page >= totalPages} label="Next page">
        <ChevronRight className="size-4" />
      </PageArrow>
    </nav>
  )
}
