// app/profile/page.tsx
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { fetchMyMember } from "@/lib/actions"

// A member user's own profile — resolves their linked member and reuses the member detail view.
export default async function ProfilePage() {
  const session = await getSession()
  if (!session) redirect('/auth/signin')

  const member = await fetchMyMember()

  if (!member) {
    return (
      <main className="p-8 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">My Profile</h1>
        <p className="text-muted-foreground">
          There is no member linked to your account yet. Please contact your club.
        </p>
      </main>
    )
  }

  redirect(`/members/${member.id}`)
}
