import { fetchMembers, fetchTrainingsPage, TrainingsPage } from "@/lib/actions";
import { columns, Training } from "./columns";
import { AddTrainingDialog } from "@/components/ui/addTrainingDialog";
import { DataTableTrainings } from "@/components/ui/data-table-trainings";
import { TrainingsPagination } from "./trainings-pagination";

function parsePage(value?: string) {
    const page = Number(value);
    return Number.isInteger(page) && page >= 1 ? page : 1;
}

export default async function Trainings({
    searchParams,
}: {
    searchParams: Promise<{ page?: string }>
}) {
    const { page } = await searchParams;

    // only the requested page of trainings, not all of them
    const [result, members] = await Promise.all([
        fetchTrainingsPage(parsePage(page)) as Promise<TrainingsPage<Training>>,
        fetchMembers(),
    ]);

    return (
        <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
            <div className="container w-full max-w-none px-0">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-bold mb-8">Trainings</h1>
                    <AddTrainingDialog members={members} />
                </div>
                <DataTableTrainings columns={columns} data={result.trainings} members={members} />
                <TrainingsPagination
                    page={result.page}
                    totalPages={result.totalPages}
                    total={result.total}
                />
            </div>
        </main>
    )
}
