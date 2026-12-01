// lib/payments.ts

// New members are created with lastPayment = 1970-01-01, meaning "never paid".
// Compare against a day past the epoch rather than the exact date: a sentinel
// stored as local midnight comes back as 1969-12-31T23:00Z.
const NEVER_PAID_CUTOFF = Date.UTC(1970, 0, 2)

/** Whether a member's lastPayment is a real payment date, not the "never paid" sentinel. */
export function hasPaid(lastPayment: string | null | undefined) {
  if (!lastPayment) return false
  const time = new Date(lastPayment).getTime()
  return !Number.isNaN(time) && time > NEVER_PAID_CUTOFF
}
