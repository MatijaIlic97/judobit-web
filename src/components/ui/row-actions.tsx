import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Uniform container for a data-table row's action buttons, so every table
 * spaces and aligns its actions the same way.
 */
export function RowActions({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex items-center gap-1", className)}>{children}</div>
  )
}
