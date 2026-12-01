// app/promotions/page.tsx
import { fetchMembers, fetchPromotions, fetchTrainings } from "@/lib/actions"
import { trainingStatsSinceLastPromotion } from "@/lib/training-stats"
import { AddPromotionDialog } from "./add-promotion-dialog"
import { DataTable } from "@/components/ui/data-table"
import { columns } from "./columns"

export default async function Promotions() {
  const [promotions, members, trainings] = await Promise.all([
    fetchPromotions(),
    fetchMembers(),
    fetchTrainings(),
  ])
  // Computed here so the full training history never has to reach the browser.
  const trainingStats = trainingStatsSinceLastPromotion(members ?? [], trainings ?? [])

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold mb-8">Promotions</h1>
          <AddPromotionDialog />
        </div>
        <DataTable columns={columns} data={promotions} members={members} meta={{ trainingStats }} />
      </div>
    </main>
  )
}