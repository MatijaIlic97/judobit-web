'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Debtor } from '@/lib/actions'
import { LOCATION_LABELS, LOCATIONS, locationLabel } from '@/lib/locations'

const groups = ['JUDOCULJAK', 'JUDO1', 'JUDO2', 'JUDO3']

export function DebtView({
  debtors,
  month,
  year,
}: {
  debtors: Debtor[]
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

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (!value || value === 'ALL') params.delete(key)
    else params.set(key, value)
    router.push(`${pathname}?${params}`)
  }

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('location')
    params.delete('group')
    router.push(`${pathname}?${params}`)
  }

  const monthLabel = new Date(year, month - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-6">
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
        <span className="text-sm text-muted-foreground">
          {debtors.length} {debtors.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select
          value={searchParams.get('location') ?? 'ALL'}
          onValueChange={(v) => updateFilter('location', v)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Location">
              {(value: string | null) =>
                !value || value === 'ALL' ? 'All Locations' : locationLabel(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Locations</SelectItem>
            {LOCATIONS.map(l => <SelectItem key={l} value={l}>{LOCATION_LABELS[l]}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select
          value={searchParams.get('group') ?? 'ALL'}
          onValueChange={(v) => updateFilter('group', v)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Groups</SelectItem>
            {groups.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>

        {(searchParams.get('location') || searchParams.get('group')) && (
          <Button variant="outline" onClick={clearFilters}>
            Clear Filters
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Belt</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Start date</TableHead>
              <TableHead>First training</TableHead>
              <TableHead>Last training</TableHead>
              <TableHead className="text-center">Trainings</TableHead>
              <TableHead>Last payment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {debtors.length ? (
              debtors.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <Link
                      href={`/members/${d.id}`}
                      className="font-medium hover:text-blue-600 hover:underline dark:hover:text-blue-400"
                    >
                      {d.firstName} {d.lastName}
                    </Link>
                  </TableCell>
                  <TableCell>{locationLabel(d.location)}</TableCell>
                  <TableCell>{d.belt}</TableCell>
                  <TableCell>{d.phoneNumber || d.parentPhoneNumber || '—'}</TableCell>
                  <TableCell>
                    {d.startDate ? new Date(d.startDate).toLocaleDateString('en-GB') : '—'}
                  </TableCell>
                  <TableCell>
                    {d.firstTraining ? new Date(d.firstTraining).toLocaleDateString('en-GB') : '—'}
                  </TableCell>
                  <TableCell>
                    {d.lastTraining ? new Date(d.lastTraining).toLocaleDateString('en-GB') : '—'}
                  </TableCell>
                  <TableCell className="text-center">{d.trainingsAttended}</TableCell>
                  <TableCell>
                    {d.lastPayment ? new Date(d.lastPayment).toLocaleDateString('en-GB') : '—'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  No unpaid members for this month.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
