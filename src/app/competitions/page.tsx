import { fetchCompetitions, fetchMembers } from "@/lib/actions";
import { columns, Competition } from "./columns";
import { AddCompetitionDialog } from "@/components/ui/addCompetitionDialog";
import { DataTableTrainings } from "@/components/ui/data-table-trainings";

export default async function Competitions() {
    const competitions: Competition[] = await fetchCompetitions();
    const members = await fetchMembers();

    return (
        <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
            <div className="container w-full max-w-none px-0">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-bold">Competitions</h1>
                    <AddCompetitionDialog members={members} />
                </div>
                <DataTableTrainings columns={columns} data={competitions} members={members} />
            </div>
        </main>
    )
}
