// Belt order, matching the backend's `Belt` enum. Kept in a plain module so
// both server and client components can read it.

export const BELTS = [
  'NO_BELT',
  'WHITE',
  'WHITE_YELLOW',
  'YELLOW',
  'YELLOW_ORANGE',
  'ORANGE',
  'ORANGE_GREEN',
  'GREEN',
  'GREEN_BLUE',
  'BLUE',
  'BROWN',
  'BLACK',
] as const

export type Belt = (typeof BELTS)[number]

/** The belt after this one, or the same belt if it's already the last. */
export function nextBelt(belt: string): string {
  const index = BELTS.indexOf(belt as Belt)
  if (index === -1) return belt
  return BELTS[index + 1] ?? belt
}

/**
 * Trainings a member should attend after their last promotion before they're
 * ready for the next belt, keyed by the belt they hold now.
 *
 * WHITE, YELLOW and ORANGE come from the club; GREEN onwards continue the same
 * +80 step. Belts not listed (NO_BELT, the half belts, BLACK) have no goal yet
 * and show "—" in the candidates dialog.
 */
export const PROMOTION_GOALS: Partial<Record<Belt, number>> = {
  WHITE: 80,   // → YELLOW
  YELLOW: 160, // → ORANGE
  ORANGE: 240, // → GREEN
  GREEN: 320,  // → BLUE
  BLUE: 400,   // → BROWN
  BROWN: 480,  // → BLACK
}

export function promotionGoal(belt: string): number | null {
  return PROMOTION_GOALS[belt as Belt] ?? null
}
