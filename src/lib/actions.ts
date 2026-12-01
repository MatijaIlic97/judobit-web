"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { authFetch } from "./authFetch";
import { BACKEND_URL } from "./constants";

export const fetchMembers = async (
  filters?: {
    belt?: string
    location?: string
    group?: string
    gender?: string
  }
) => {
  try {
    const params = new URLSearchParams()
    if (filters?.belt) params.set('belt', filters.belt)
    if (filters?.location) params.set('location', filters.location)
    if (filters?.group) params.set('group', filters.group)
    if (filters?.gender) params.set('gender', filters.gender)

    const url = `${BACKEND_URL}/members${params.toString() ? `?${params.toString()}` : ''}`

    const res = await authFetch(url, { cache: 'no-store' })

    if (res.status === 401) {
      redirect('/auth/signin')
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching members:', error);
    return [];
  }
};

export const fetchLeaderboard = async (
  filters?: {
    location?: string
    group?: string
    gender?: string
    year?: string
  }
) => {
  try {
    const params = new URLSearchParams()
    if (filters?.location) params.set('location', filters.location)
    if (filters?.group) params.set('group', filters.group)
    if (filters?.gender) params.set('gender', filters.gender)
    if (filters?.year) params.set('year', filters.year)

    const url = `${BACKEND_URL}/members/leaderboard${params.toString() ? `?${params.toString()}` : ''}`

    const res = await authFetch(url, { cache: 'no-store' })

    if (res.status === 401) {
      redirect('/auth/signin')
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
};

// Trainings with `from <= date < to` (either bound optional); without a range,
// every training ever held — a large response, so pass one when you can.
export const fetchTrainings = async (range?: { from?: Date; to?: Date }) => {
  try {
    const params = new URLSearchParams();
    if (range?.from) params.set('from', range.from.toISOString());
    if (range?.to) params.set('to', range.to.toISOString());
    const query = params.toString();
    const response = await authFetch(`${BACKEND_URL}/training${query ? `?${query}` : ''}`, {
      cache: 'no-store',
    });
    if (response.status === 401) redirect('/auth/signin')
    if (!response.ok) return [];
    return response.json();
  } catch (error) {
    // redirect() works by throwing — let it through
    unstable_rethrow(error)
    console.error('Error fetching trainings:', error);
    return [];
  }
};

// not exported: a "use server" file may only export async functions
const TRAININGS_PAGE_SIZE = 12

export type TrainingsPage<T = unknown> = {
  trainings: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// One page of trainings, newest first. The backend clamps a page past the end
// to the last one, so `page` in the result can differ from the one asked for.
export const fetchTrainingsPage = async (page: number): Promise<TrainingsPage> => {
  const empty: TrainingsPage = {
    trainings: [], total: 0, page: 1, pageSize: TRAININGS_PAGE_SIZE, totalPages: 1,
  }
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(TRAININGS_PAGE_SIZE),
    })
    const res = await authFetch(`${BACKEND_URL}/training/paged?${params}`, {
      cache: 'no-store',
    })
    if (res.status === 401) redirect('/auth/signin')
    if (!res.ok) return empty
    return res.json()
  } catch (error) {
    // redirect() works by throwing — let it through
    unstable_rethrow(error)
    console.error('Error fetching trainings page:', error)
    return empty
  }
}

export type CheckInEligible = {
  id: number
  firstName: string
  lastName: string
  picture?: string
  alreadyCheckedIn: boolean
}

export type CheckInInfo = {
  training: {
    id: number
    date: string
    group: string
    location: string
    description: string
    checkInExpiresAt: string
  }
  expired: boolean
  eligible: CheckInEligible[]
}

// Per-training self check-in state for the logged-in user (self for members, children for parents).
export const fetchCheckInInfo = async (
  trainingId: number | string,
): Promise<CheckInInfo | null> => {
  try {
    const res = await authFetch(`${BACKEND_URL}/training/${encodeURIComponent(trainingId)}/checkin`, {
      cache: 'no-store',
    })
    if (res.status === 401) redirect('/auth/signin')
    if (!res.ok) return null
    return res.json()
  } catch (err) {
    console.error('fetchCheckInInfo error:', err)
    return null
  }
}

type TrainingWithCheckIn = { createdAt?: string | null }

// Trainings whose 45-minute check-in window is still open (for the staff live QR page).
export const fetchActiveTrainings = async () => {
  const trainings = (await fetchTrainings()) as TrainingWithCheckIn[]
  if (!Array.isArray(trainings)) return []
  const now = Date.now()
  return trainings.filter(
    (t) => t.createdAt && new Date(t.createdAt).getTime() +  (45 * 60 * 1000) > now,
  )
}

export const fetchMemberStats = async (id: number) => {
  try {
    const res = await authFetch(`${BACKEND_URL}/members/${encodeURIComponent(id)}/stats`, {
      cache: 'no-store',
    })
    if (res.status === 401) redirect('/auth/signin')  
    return res.json()
  } catch (err) {
    console.error('fetchMemberStats error:', err)
    return []
  }
}

// With a month and year, only that month's payments; without, all of them
// (the debt calculation needs every payment).
export const fetchPayments = async (month?: number, year?: number) => {
  try {
    const params = new URLSearchParams()
    if (month) params.set('month', String(month))
    if (year) params.set('year', String(year))
    const query = params.toString()
    const res = await authFetch(`${BACKEND_URL}/payments${query ? `?${query}` : ''}`, {
      cache: 'no-store',
    })
    if (res.status === 401) redirect('/auth/signin')
    if (!res.ok) return []
    return res.json()
  } catch (err) {
    // redirect() works by throwing — let it through
    unstable_rethrow(err)
    console.error('fetchPayments error:', err)
    return []
  }
}

export const fetchCashRegisters = async () => {
  try {
    const res = await authFetch(`${BACKEND_URL}/cash-registers`, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    return res.json()
  } catch (err) {
    console.error('fetchCashRegisters error:', err)
    return []
  }
}

export const fetchCashRegister = async (location: string, month?: number, year?: number) => {
  try {
    const params = new URLSearchParams()
    if (month) params.set('month', String(month))
    if (year) params.set('year', String(year))
    const url = `${BACKEND_URL}/cash-registers/${encodeURIComponent(location)}${params.toString() ? `?${params}` : ''}`
    const res = await authFetch(url, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    return res.json()
  } catch (err) {
    console.error('fetchCashRegister error:', err)
    return null
  }
}

export const fetchCompetitions = async () => {
  try {
    const res = await authFetch(`${BACKEND_URL}/competition`, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    return res.json()
  } catch (err) {
    console.error('fetchCompetitions error:', err)
    return []
  }
}

export type Debtor = {
  id: number
  firstName: string
  lastName: string
  location: string
  group: string
  belt: string
  phoneNumber: string
  parentPhoneNumber: string
  trainingsAttended: number
  lastPayment: string | null
  startDate: string | null
  firstTraining: string | null
  lastTraining: string | null
}

// Members present at >= 1 training in the given month who have no payment that month.
export const fetchDebt = async (
  month: number,
  year: number,
  filters?: { location?: string; group?: string },
): Promise<Debtor[]> => {
  try {
    // only the selected month's trainings and payments — the in-month checks
    // below stay as a safety net (e.g. against a backend that ignores the range)
    const [trainings, payments, members] = await Promise.all([
      fetchTrainings({ from: new Date(year, month - 1, 1), to: new Date(year, month, 1) }),
      fetchPayments(month, year),
      fetchMembers(),
    ])

    // startDate is not always embedded in the nested training member payload
    const startDateById = new Map<number, string | null>(
      (members as { id: number; startDate?: string | null }[]).map(m => [
        m.id,
        m.startDate ?? null,
      ]),
    )

    const inMonth = (dateStr: string) => {
      const d = new Date(dateStr)
      return d.getMonth() + 1 === month && d.getFullYear() === year
    }

    // members who attended at least one training this month, with attendance count
    type TrainingMember = {
      id: number
      firstName: string
      lastName: string
      location: string
      group: string
      belt: string
      phoneNumber: string
      parentPhoneNumber: string
      lastPayment?: string | null
      startDate?: string | null
    }
    const present = new Map<number, Debtor>()
    for (const training of trainings as { date: string; members: TrainingMember[] }[]) {
      if (!inMonth(training.date)) continue
      for (const m of training.members ?? []) {
        if (filters?.location && m.location !== filters.location) continue
        if (filters?.group && m.group !== filters.group) continue
        const existing = present.get(m.id)
        if (existing) {
          existing.trainingsAttended += 1
          if (
            !existing.firstTraining ||
            new Date(training.date) < new Date(existing.firstTraining)
          ) {
            existing.firstTraining = training.date
          }
          if (
            !existing.lastTraining ||
            new Date(training.date) > new Date(existing.lastTraining)
          ) {
            existing.lastTraining = training.date
          }
        } else {
          present.set(m.id, {
            id: m.id,
            firstName: m.firstName,
            lastName: m.lastName,
            location: m.location,
            group: m.group,
            belt: m.belt,
            phoneNumber: m.phoneNumber,
            parentPhoneNumber: m.parentPhoneNumber,
            trainingsAttended: 1,
            lastPayment: m.lastPayment ?? null,
            startDate: m.startDate ?? startDateById.get(m.id) ?? null,
            firstTraining: training.date,
            lastTraining: training.date,
          })
        }
      }
    }

    // members who paid this month
    const paid = new Set<number>()
    for (const payment of payments as { date: string; members: { id: number }[] }[]) {
      if (!inMonth(payment.date)) continue
      for (const m of payment.members ?? []) paid.add(m.id)
    }

    // members who joined after the 10th of the selected month owe nothing yet
    const joinedLateInMonth = (startDate: string | null) => {
      if (!startDate) return false
      const d = new Date(startDate)
      return (
        d.getMonth() + 1 === month &&
        d.getFullYear() === year &&
        d.getDate() > 10
      )
    }

    // members still inside their first two weeks of training owe nothing yet
    const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000
    const withinFirstTwoWeeks = (
      startDate: string | null,
      lastTraining: string | null,
    ) => {
      if (!startDate || !lastTraining) return false
      const diff = new Date(lastTraining).getTime() - new Date(startDate).getTime()
      return diff >= 0 && diff <= TWO_WEEKS_MS
    }

    return [...present.values()]
      .filter(
        d =>
          !paid.has(d.id) &&
          !joinedLateInMonth(d.startDate) &&
          !withinFirstTwoWeeks(d.startDate, d.lastTraining),
      )
      .sort((a, b) => a.lastName.localeCompare(b.lastName))
  } catch (err) {
    console.error('fetchDebt error:', err)
    return []
  }
}

export type Profile = {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  location: string
  createdAt: string
}

// The logged-in user's own account info (works for any role).
export const fetchProfile = async (): Promise<Profile | null> => {
  try {
    const res = await authFetch(`${BACKEND_URL}/auth/me`, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    return res.json()
  } catch (err) {
    console.error('fetchProfile error:', err)
    return null
  }
}

export type ChildProfile = {
  id: number
  firstName: string
  lastName: string
  belt?: string
  location?: string
  group?: string
  picture?: string
}

// The children (members) linked to the logged-in parent user.
export const fetchMyChildren = async (): Promise<ChildProfile[]> => {
  try {
    const res = await authFetch(`${BACKEND_URL}/members/my-children`, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    if (!res.ok) return []
    return res.json()
  } catch (err) {
    console.error('fetchMyChildren error:', err)
    return []
  }
}

// The member record linked to the logged-in member user (for their own profile).
export const fetchMyMember = async (): Promise<{ id: number } | null> => {
  try {
    const res = await authFetch(`${BACKEND_URL}/members/me`, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    if (!res.ok) return null
    return res.json()
  } catch (err) {
    console.error('fetchMyMember error:', err)
    return null
  }
}

export const fetchPromotions = async () => {
  try {
    const res = await authFetch(`${BACKEND_URL}/promotions`, { cache: 'no-store' })
    if (res.status === 401) redirect('/auth/signin')
    return res.json()
  } catch (err) {
    console.error('fetchPromotions error:', err)
    return []
  }
}
