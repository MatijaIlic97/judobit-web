'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DEFAULT_SECTION, isLocation, LOCATION_LABELS, LOCATIONS, locationLabel } from '@/lib/locations'

/**
 * Section picker for a dashboard card. Each card passes its own `param`, so
 * picking a section on one card leaves the others alone.
 */
export function SectionSelect({
  param = 'section',
  className,
}: {
  param?: string
  className?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  // same rule as the dashboard: anything that isn't a real section is ignored
  const requested = searchParams.get(param)
  const section = isLocation(requested) ? requested : DEFAULT_SECTION

  const handleChange = (value: string | null) => {
    if (!value) return
    const params = new URLSearchParams(searchParams.toString())
    params.set(param, value)
    // Only one number on the page changes — don't jump the user to the top.
    router.push(`?${params.toString()}`, { scroll: false })
  }

  return (
    <Select value={section} onValueChange={handleChange}>
      <SelectTrigger size="sm" className={className}>
        {/* Resolve the label ourselves so the trigger shows the section's name
            on the server render, instead of flashing the placeholder until
            hydration. */}
        <SelectValue>
          {(value: string | null) => (value ? locationLabel(value) : 'Section')}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {LOCATIONS.map(location => (
          <SelectItem key={location} value={location}>
            {LOCATION_LABELS[location]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
