import { fetchLeaderboard } from "@/lib/actions";
import { Suspense } from "react";
import { LeaderboardFilters } from "./leaderboard-filters";
import { LeaderboardTable } from "./leaderboard-table";

export default async function Leaderboard({ searchParams }: { searchParams: Promise<{ location?: string; group?: string; gender?: string; year?: string }> }) {
  const params = await searchParams
  const members = await fetchLeaderboard(params)
  const year = params.year ?? new Date().getFullYear()

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Leaderboard <span className="text-2xl font-normal text-muted-foreground">({year})</span></h1>
        </div>
        <Suspense fallback={<div>Loading filters...</div>}>
          <LeaderboardFilters />
        </Suspense>
        <LeaderboardTable data={members} />
      </div>
    </main>
  );
}
