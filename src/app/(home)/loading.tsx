// app/(home)/loading.tsx — in a route group so it covers only the home page,
// not every route (a root app/loading.tsx would).
import { Skeleton } from "@/components/ui/skeleton"

// Shown immediately while the dashboard loads. Mirrors its layout (hero, four
// stat cards, two panels) so nothing jumps when the real content arrives.
export default function HomeLoading() {
  return (
    <main className="flex min-h-screen flex-col px-4 py-8 md:px-10 md:py-12" aria-busy="true">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {/* hero, in the app bar's colours */}
        <div className="h-40 animate-pulse rounded-2xl bg-gradient-to-br from-blue-400 to-blue-200 md:h-48 dark:from-blue-900 dark:to-blue-950" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading dashboard…</span>
    </main>
  )
}
