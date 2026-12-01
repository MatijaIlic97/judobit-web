// app/payments/month-nav.tsx
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

const ARROW_CLASS =
  "flex size-8 shrink-0 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

/** Link to the payments of the month `delta` months away, rolling over years. */
function monthHref(year: number, month: number, delta: number) {
  const shifted = new Date(year, month - 1 + delta, 1)
  return `/payments?month=${shifted.getMonth() + 1}&year=${shifted.getFullYear()}`
}

export function MonthNav({ year, month }: { year: number; month: number }) {
  const label = new Date(year, month - 1, 1).toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
  })

  return (
    <nav aria-label="Payments month" className="mb-4 flex items-center gap-2">
      <Link
        href={monthHref(year, month, -1)}
        aria-label="Previous month"
        title="Previous month"
        className={ARROW_CLASS}
      >
        <ChevronLeft className="size-4" />
      </Link>
      <span className="w-40 text-center text-lg font-medium">{label}</span>
      <Link
        href={monthHref(year, month, 1)}
        aria-label="Next month"
        title="Next month"
        className={ARROW_CLASS}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  )
}
