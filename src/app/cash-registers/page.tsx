import { fetchCashRegister } from "@/lib/actions"
import { CashRegisterView, LocationPicker } from "./cash-register-view"
import { Suspense } from "react"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { getSession } from "@/lib/session"
import { Role } from "@/lib/type"
import { redirect } from "next/navigation"
import { fetchProfile } from "@/lib/actions"
import { locationLabel } from "@/lib/locations"

export default async function CashRegisters({
  searchParams,
}: {
  searchParams: Promise<{ location?: string; month?: string; year?: string }>
}) {
  // Cash registers are limited to admins and head trainers.
  const session = await getSession()
  const role = session?.user?.role
  if (role !== Role.ADMIN && role !== Role.HEAD_TRAINER) {
    redirect(role === Role.PARENT || role === Role.MEMBER ? '/leaderboard' : '/members')
  }

  const params = await searchParams
  const now = new Date()
  const month = params.month ? parseInt(params.month) : now.getMonth() + 1
  const year = params.year ? parseInt(params.year) : now.getFullYear()

  // Admins can browse any location; head trainers are locked to their own.
  const isAdmin = role === Role.ADMIN
  let location = params.location
  if (!isAdmin) {
    const profile = await fetchProfile()
    if (!profile?.location) {
      return (
        <main className="p-8 max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Cash Registers</h1>
          <p className="text-muted-foreground">No location is assigned to your account.</p>
        </main>
      )
    }
    location = profile.location
  }

  if (!location) {
    return (
      <main className="p-8 max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Cash Registers</h1>
        <p className="text-muted-foreground mb-8">Select a location to view its cash register</p>
        <Suspense>
          <LocationPicker />
        </Suspense>
      </main>
    )
  }

  const register = await fetchCashRegister(location, month, year)

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        {isAdmin && (
          <Link href="/cash-registers" className="text-muted-foreground hover:text-foreground">
            <ChevronLeft className="w-5 h-5" />
          </Link>
        )}
        <h1 className="text-4xl font-bold">{locationLabel(location)}</h1>
      </div>
      {register ? (
        <Suspense>
          <CashRegisterView register={register} month={month} year={year} />
        </Suspense>
      ) : (
        <p className="text-muted-foreground">Could not load cash register data.</p>
      )}
    </main>
  )
}
