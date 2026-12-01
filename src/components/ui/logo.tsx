import { Medal } from "lucide-react"

import { cn } from "@/lib/utils"

const sizes = {
  sm: { badge: "size-8 rounded-lg", icon: "size-5", text: "text-lg" },
  lg: { badge: "size-14 rounded-2xl md:size-18", icon: "size-8 md:size-10", text: "text-3xl" },
} as const

/** App logo: a medal badge followed by the "JudoBit" wordmark. */
export function Logo({
  size = "sm",
  withText = true,
  className,
}: {
  size?: keyof typeof sizes
  withText?: boolean
  className?: string
}) {
  const s = sizes[size]

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-blue-600 text-white shadow-sm dark:bg-blue-500",
          s.badge
        )}
      >
        <Medal className={s.icon} />
      </span>
      {withText && (
        <span className={cn("font-bold tracking-tight", s.text)}>JudoBit</span>
      )}
    </span>
  )
}
