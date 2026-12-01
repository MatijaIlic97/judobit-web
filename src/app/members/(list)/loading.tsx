// app/members/(list)/loading.tsx — in a route group so it covers only the
// list, not /members/[id]
import { Skeleton } from "@/components/ui/skeleton"

// Shown immediately on navigation while the members page loads. Mirrors the
// page's layout so nothing jumps when the real content arrives.
export default function MembersLoading() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24" aria-busy="true">
      <div className="container w-full max-w-none px-0">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Members</h1>
          <Skeleton className="h-9 w-32" />
        </div>
        {/* filters */}
        <div className="mb-4 flex flex-wrap gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-36" />
          ))}
        </div>
        {/* search box + table */}
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-full max-w-sm" />
          <div className="space-y-3 rounded-md border p-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only">Loading members…</span>
    </main>
  )
}
