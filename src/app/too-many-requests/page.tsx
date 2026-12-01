// app/too-many-requests/page.tsx
'use client'
import { Button } from "@/components/ui/button"
import { TOO_MANY_ATTEMPTS } from "@/lib/auth-limits"

// Shown (via a rewrite in proxy.ts, so the address bar keeps the page the user
// asked for) when the backend's rate limiter refused to refresh their session.
// Reloading after the minute retries that page with the session intact.
export default function TooManyRequests() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4 rounded-md border bg-card p-8 text-card-foreground">
        <h1 className="text-2xl font-bold">Slow down a little</h1>
        <p className="text-sm text-muted-foreground">{TOO_MANY_ATTEMPTS}</p>
        <Button className="w-full" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    </main>
  )
}
