import { fetchMembers } from "@/lib/actions";
import { AddMemberDialog } from "@/components/ui/addMemberDialog";
import { columns } from "../columns";
import { DataTable } from "@/components/ui/data-table";
import { Suspense } from "react";
import { MembersFilters } from "../members-filters";


export default async function Members({ searchParams }: { searchParams: Promise<{ belt?: string; location?: string; group?: string; gender?: string }> }) {
  const params = await searchParams
  const members = await fetchMembers(params)

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Members <span className="text-2xl font-normal text-muted-foreground">({members.length})</span></h1>
          <AddMemberDialog backendUrl={process.env.BACKEND_URL ?? ''} />
        </div>
        <Suspense fallback={<div>Loading filters...</div>}>
          <MembersFilters />  {/* ✅ wrapped in Suspense */}
        </Suspense>
        {/* 25 rows at a time: each row mounts its own edit form, so rendering
            every member at once was what made this page slow */}
        <DataTable columns={columns} data={members} pageSize={25} />
      </div>
    </main>
  );
}