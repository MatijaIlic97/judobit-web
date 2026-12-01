'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { AddExpenseDialog } from './add-expense-dialog'
import { AddRevenueDialog } from './add-revenue-dialog'
import { LOCATION_LABELS, REGISTER_LOCATIONS } from '@/lib/locations'

type Member = { id: number; firstName: string; lastName: string }
type Payment = { id: number; date: string; value: number; members: Member[] }
type Expense = { id: number; date: string; value: number; description: string }
type Revenue = { id: number; date: string; value: number; description: string }

type CashRegister = {
  id: number
  location: string
  balance: number
  payments: Payment[]
  expenses: Expense[]
  revenues: Revenue[]
}

type TableRow = {
  key: string
  date: string
  type: 'Payment' | 'Expense' | 'Revenue'
  description: string
  value: number
}

export function CashRegisterView({
  register,
  month,
  year,
}: {
  register: CashRegister
  month: number
  year: number
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const setMonthYear = (m: number, y: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('month', String(m))
    params.set('year', String(y))
    router.push(`${pathname}?${params}`)
  }

  const prevMonth = () => {
    if (month === 1) setMonthYear(12, year - 1)
    else setMonthYear(month - 1, year)
  }

  const nextMonth = () => {
    if (month === 12) setMonthYear(1, year + 1)
    else setMonthYear(month + 1, year)
  }

  const monthLabel = new Date(year, month - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' })

  const monthlyPayments = register.payments.reduce((s, p) => s + p.value, 0)
  const monthlyRevenues = register.revenues.reduce((s, r) => s + r.value, 0)
  const monthlyExpenses = register.expenses.reduce((s, e) => s + e.value, 0)
  const monthlyBalance = monthlyPayments + monthlyRevenues - monthlyExpenses

  const rows: TableRow[] = [
    ...register.payments.map(p => ({
      key: `p-${p.id}`,
      date: p.date,
      type: 'Payment' as const,
      description: p.members.map(m => `${m.firstName} ${m.lastName}`).join(', '),
      value: p.value,
    })),
    ...register.revenues.map(r => ({
      key: `r-${r.id}`,
      date: r.date,
      type: 'Revenue' as const,
      description: r.description,
      value: r.value,
    })),
    ...register.expenses.map(e => ({
      key: `e-${e.id}`,
      date: e.date,
      type: 'Expense' as const,
      description: e.description,
      value: -e.value,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="space-y-6">
      {/* Month picker + balance */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft />
          </Button>
          <span className="w-36 text-center text-sm font-medium">{monthLabel}</span>
          <Button variant="ghost" size="icon-sm" onClick={nextMonth} aria-label="Next month">
            <ChevronRight />
          </Button>
        </div>
        <div className="flex gap-2">
          <AddExpenseDialog location={register.location} />
          <AddRevenueDialog location={register.location} />
        </div>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-md border p-4">
          <p className="text-xs text-muted-foreground mb-1">Monthly balance</p>
          <p className={`text-2xl font-bold ${monthlyBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {monthlyBalance.toLocaleString()} RSD
          </p>
        </div>
        <div className="rounded-md border p-4">
          <p className="text-xs text-muted-foreground mb-1">Payments</p>
          <p className="text-xl font-semibold text-green-600">+{monthlyPayments.toLocaleString()} RSD</p>
        </div>
        <div className="rounded-md border p-4">
          <p className="text-xs text-muted-foreground mb-1">Revenues</p>
          <p className="text-xl font-semibold text-green-600">+{monthlyRevenues.toLocaleString()} RSD</p>
        </div>
        <div className="rounded-md border p-4">
          <p className="text-xs text-muted-foreground mb-1">Expenses</p>
          <p className="text-xl font-semibold text-red-600">-{monthlyExpenses.toLocaleString()} RSD</p>
        </div>
      </div>

      {/* <div className="text-sm text-muted-foreground">
        Total balance (all time): <span className="font-medium text-foreground">{register.balance.toLocaleString()} RSD</span>
      </div> */}

      {/* Combined table */}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No entries for {monthLabel}
                </TableCell>
              </TableRow>
            ) : (
              rows.map(row => (
                <TableRow key={row.key}>
                  <TableCell>{new Date(row.date).toLocaleDateString('en-GB')}</TableCell>
                  <TableCell>
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${row.type === 'Payment' ? 'bg-blue-100 text-blue-700' :
                        row.type === 'Revenue' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                      }`}>
                      {row.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{row.description}</TableCell>
                  <TableCell className={`text-right font-medium ${row.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {row.value >= 0 ? '+' : ''}{row.value.toLocaleString()} RSD
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export function LocationPicker() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const selectLocation = (loc: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('location', loc)
    router.push(`${pathname}?${params}`)
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {REGISTER_LOCATIONS.map((location) => (
        <button
          key={location}
          onClick={() => selectLocation(location)}
          className="rounded-md border p-6 text-center hover:bg-muted transition-colors font-medium text-lg"
        >
          {LOCATION_LABELS[location]}
        </button>
      ))}
    </div>
  )
}
