// app/leaderboard/leaderboard-filters.tsx
'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { LOCATION_LABELS, LOCATIONS, locationLabel } from '@/lib/locations'

const groups = ['JUDOCULJAK', 'JUDO1', 'JUDO2', 'JUDO3']
const genders = ['M', 'F']

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 5 }, (_, i) => String(currentYear - i))

export function LeaderboardFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (!value || value === 'ALL') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`?${params.toString()}`)
  }

  const clearFilters = () => router.push('?')
  const hasFilters = searchParams.toString() !== ''

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <Select
        value={searchParams.get('location') ?? 'ALL'}
        onValueChange={(v) => updateFilter('location', v)}
      >
        <SelectTrigger className="w-[180px]">
          {/* show the location's name, not its code, from the first render */}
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

      <Select
        value={searchParams.get('gender') ?? 'ALL'}
        onValueChange={(v) => updateFilter('gender', v)}
      >
        <SelectTrigger className="w-[130px]">
          <SelectValue placeholder="Gender" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Genders</SelectItem>
          {genders.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get('year') ?? String(currentYear)}
        onValueChange={(v) => updateFilter('year', v)}
      >
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent>
          {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="outline" onClick={clearFilters}>
          Clear Filters
        </Button>
      )}
    </div>
  )
}
