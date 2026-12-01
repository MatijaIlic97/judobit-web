'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Cake, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { locationLabel } from '@/lib/locations'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type RawMember = {
  id: number
  firstName: string
  lastName: string
  dob: string
  picture: string
  location: string
}

type BirthdayMember = {
  id: number
  firstName: string
  lastName: string
  picture: string
  location: string
  age: number
}

type CalendarDay = {
  dateStr: string
  isToday: boolean
  isCurrentMonth: boolean
  members: BirthdayMember[]
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function getWeeksForMonth(year: number, month: number, members: RawMember[], today: Date): CalendarDay[][] {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const startDow = firstDay.getDay()
  const daysFromMonday = startDow === 0 ? 6 : startDow - 1
  const startDate = new Date(firstDay)
  startDate.setDate(firstDay.getDate() - daysFromMonday)

  const endDow = lastDay.getDay()
  const daysToSunday = endDow === 0 ? 0 : 7 - endDow
  const endDate = new Date(lastDay)
  endDate.setDate(lastDay.getDate() + daysToSunday)

  const weeks: CalendarDay[][] = []
  const current = new Date(startDate)

  while (current <= endDate) {
    const week: CalendarDay[] = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(current)
      const mm = date.getMonth() + 1
      const dd = date.getDate()
      const currentYear = date.getFullYear()

      const birthdayMembers = members
        .filter(m => {
          if (!m.dob) return false
          const dob = new Date(m.dob)
          return dob.getMonth() + 1 === mm && dob.getDate() === dd
        })
        .map(m => {
          const dob = new Date(m.dob)
          return {
            id: m.id,
            firstName: m.firstName,
            lastName: m.lastName,
            picture: m.picture,
            location: m.location,
            age: currentYear - dob.getFullYear(),
          }
        })

      week.push({
        dateStr: `${currentYear}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`,
        isToday: date.getTime() === today.getTime(),
        isCurrentMonth: date.getMonth() === month,
        members: birthdayMembers,
      })

      current.setDate(current.getDate() + 1)
    }
    weeks.push(week)
  }

  return weeks
}

function DayCell({
  day,
  dayIndex,
  onClick,
}: {
  day: CalendarDay
  dayIndex: number
  onClick: () => void
}) {
  const hasBirthdays = day.members.length > 0
  return (
    <button
      onClick={hasBirthdays ? onClick : undefined}
      className={[
        'relative flex flex-col items-center justify-between rounded-xl border p-2 sm:p-3 min-h-20 sm:min-h-24 transition-colors w-full',
        day.isToday ? 'border-primary bg-primary/5' : 'border-border bg-background',
        !day.isCurrentMonth ? 'opacity-35' : '',
        hasBirthdays ? 'cursor-pointer hover:bg-muted' : 'cursor-default',
      ].join(' ')}
    >
      <span className={`text-[10px] sm:text-xs font-medium ${day.isToday ? 'text-primary' : 'text-muted-foreground'}`}>
        {DAY_NAMES[dayIndex]}
      </span>
      <span className={`text-sm sm:text-base font-semibold text-center leading-tight ${day.isToday ? 'text-primary' : ''}`}>
        {formatDate(day.dateStr)}
      </span>
      {hasBirthdays ? (
        <span className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-primary text-[10px] sm:text-xs font-bold text-primary-foreground">
          {day.members.length}
        </span>
      ) : (
        <span className="h-5 sm:h-6" />
      )}
    </button>
  )
}

export function BirthdayCalendar({ members }: { members: RawMember[] }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null)

  const weeks = getWeeksForMonth(year, month, members, today)

  function prevMonth() {
    if (month === 0) {
      setMonth(11)
      setYear(year - 1)
    } else {
      setMonth(month - 1)
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0)
      setYear(year + 1)
    } else {
      setMonth(month + 1)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="icon" onClick={prevMonth}>
          <ChevronLeft className="size-5" />
        </Button>
        <h2 className="text-xl font-semibold">
          {MONTH_NAMES[month]} {year}
        </h2>
        <Button variant="ghost" size="icon" onClick={nextMonth}>
          <ChevronRight className="size-5" />
        </Button>
      </div>

      <div className="space-y-6">
        {weeks.map((week, wi) => (
          <div key={wi}>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Week {wi + 1}
            </p>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {week.map((day, i) => (
                <DayCell
                  key={day.dateStr}
                  day={day}
                  dayIndex={i}
                  onClick={() => setSelectedDay(day)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={selectedDay !== null} onOpenChange={open => { if (!open) setSelectedDay(null) }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Cake className="size-4 text-primary" />
              {selectedDay ? formatDate(selectedDay.dateStr) : ''}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2 max-h-96 overflow-y-auto pr-1">
            {selectedDay?.members.map(m => (
              <div key={m.id} className="flex items-center gap-4">
                <Image
                  src={m.picture}
                  alt={`${m.firstName} ${m.lastName}`}
                  width={56}
                  height={56}
                  unoptimized
                  className="rounded-full object-cover shrink-0 size-14"
                />
                <div>
                  <p className="font-medium">{m.firstName} {m.lastName}</p>
                  <p className="text-sm text-muted-foreground">{locationLabel(m.location)}</p>
                  <p className="text-sm text-muted-foreground">Turning {m.age}</p>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
