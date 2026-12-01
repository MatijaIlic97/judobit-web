// app/account/page.tsx
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { fetchProfile } from "@/lib/actions"
import { AccountForm } from "./account-form"

export default async function AccountPage() {
  const session = await getSession()
  if (!session) redirect('/auth/signin')

  const profile = await fetchProfile()

  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-24">
      <div className="container mx-auto max-w-xl">
        <h1 className="text-4xl font-bold mb-8">My Account</h1>
        {profile ? (
          <AccountForm profile={profile} />
        ) : (
          <p className="text-red-500">
            Could not load your account info. Please try again later.
          </p>
        )}
      </div>
    </main>
  )
}
