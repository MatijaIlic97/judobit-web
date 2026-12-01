// app/users/page.tsx
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { AddUserDialog } from "./add-user-dialog"
import { columns } from "./columns"
import { DataTable } from "@/components/ui/data-table"

export default async function Users() {
  const session = await getSession()

  // ✅ only admins can access this page
  if (session?.user.role !== 'ADMIN') redirect('/leaderboard')

  const res = await authFetch(`${BACKEND_URL}/users`, { cache: 'no-store' })
  if (res.status === 401) redirect('/login')
  const users = await res.json()

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold mb-8">Users</h1>
          <AddUserDialog />
        </div>
        <DataTable columns={columns} data={users} />
      </div>
    </main>
  )
}

