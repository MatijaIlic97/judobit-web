// Club sections (member locations). Kept in a plain module so both server
// components and client components can read it.
//
// This is the ONLY place that names locations — every picker, filter and label
// reads from here. The values must match the API's `Location` enum.

export const LOCATIONS = [
  'NORTH_DOJO',
  'SOUTH_DOJO',
  'WEST_DOJO',
  'SCHOOL_GYM',
] as const

export type Location = (typeof LOCATIONS)[number]

export const LOCATION_LABELS: Record<Location, string> = {
  NORTH_DOJO: 'North Dojo',
  SOUTH_DOJO: 'South Dojo',
  WEST_DOJO: 'West Dojo',
  SCHOOL_GYM: 'School Gym',
}

/** Locations with their own cash register, offered for staff accounts too. */
export const REGISTER_LOCATIONS: readonly Location[] = LOCATIONS

/** Section shown on the dashboard before anyone picks one. */
export const DEFAULT_SECTION: Location = 'SOUTH_DOJO'

export function isLocation(value: string | null | undefined): value is Location {
  return value != null && (LOCATIONS as readonly string[]).includes(value)
}

/** Human-readable name for a location code; unknown codes come back as-is. */
export function locationLabel(value: string | null | undefined): string {
  if (!value) return ''
  return isLocation(value) ? LOCATION_LABELS[value] : value
}
