import { fetchDebt } from "@/lib/actions"
import { DebtView } from "./debt-view"

export default async function Debt({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string; location?: string; group?: string }>
}) {
  const params = await searchParams
  const now = new Date()
  const month = params.month ? parseInt(params.month) : now.getMonth() + 1
  const year = params.year ? parseInt(params.year) : now.getFullYear()

  const debtors = await fetchDebt(month, year, {
    location: params.location,
    group: params.group,
  })

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <h1 className="text-4xl font-bold mb-8">Debt</h1>
        <p className="text-muted-foreground mb-6">
          Members who attended at least one training but did not pay this month.
        </p>
        <DebtView debtors={debtors} month={month} year={year} />
      </div>
    </main>
  )
}
