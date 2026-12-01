"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

// No-op subscription: the "mounted" value below never changes after hydration.
const emptySubscribe = () => () => {}

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  // false during SSR and hydration, true afterwards.
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false)

  // The active theme is unknowable on the server, and next-themes already
  // reports it on the first client render, so every attribute derived from it
  // has to stay neutral until after hydration — not just the icon.
  const isDark = mounted && resolvedTheme === "dark"
  const label = isDark ? "Switch to light theme" : "Switch to dark theme"

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  )
}
