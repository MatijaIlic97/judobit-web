// app/payments/page.tsx
import { fetchPayments, fetchMembers } from "@/lib/actions"
import { DataTable } from "./data-table"
import { columns } from "./columns"
import { AddPaymentDialog } from "./add-payment-dialog"
import { PaymentsSummary } from "./payments-summary"
import { MonthNav } from "./month-nav"

/** `?month=&year=`, falling back to the current month for anything invalid. */
function parseMonth(params: { month?: string; year?: string }, today: Date) {
  const month = Number(params.month)
  const year = Number(params.year)
  const valid =
    Number.isInteger(month) && month >= 1 && month <= 12 &&
    Number.isInteger(year) && year >= 2000 && year <= 2100
  return valid
    ? { month, year }
    : { month: today.getMonth() + 1, year: today.getFullYear() }
}

export default async function Payments({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const { month, year } = parseMonth(await searchParams, new Date())

  const [payments, members] = await Promise.all([
    fetchPayments(month, year),  // ✅ only the viewed month, not every payment
    fetchMembers(),  // ✅ needed for the member selector in the dialog
  ])

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold mb-8">Payments</h1>
          <AddPaymentDialog members={members} />
        </div>
        <MonthNav year={year} month={month} />
        {/* keyed so the picked day resets when the month changes */}
        <PaymentsSummary key={`${year}-${month}`} payments={payments} year={year} month={month} />
        <DataTable columns={columns} data={payments} />
      </div>
    </main>
  )
}
