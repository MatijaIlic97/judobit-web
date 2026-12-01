// app/users/columns.tsx
'use client'
import { ColumnDef } from "@tanstack/react-table"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { EditUserDialog } from "./edit-user-dialog"
import { Trash } from "lucide-react"
import { ChildrenDialog } from "./children-dialog"
import { InviteDialog } from "./invite-dialog"
import { Button } from "@/components/ui/button"
import { RowActions } from "@/components/ui/row-actions"
import { locationLabel } from "@/lib/locations"

export type User = {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  location: string
  createdAt: string
  children: Child[]
}

export type Child = {
  id:number
  firstName: string
  lastName: string
}

function UserActions({ user }: { user: User }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm(`Delete user ${user.email}?`)) return
    const res = await fetch(`/api/users/${user.id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('User deleted')
      router.refresh()
    } else {
      toast.error('Failed to delete user')
    }
  }

  return (
    <RowActions>
      <EditUserDialog user={user} />
      <InviteDialog user={user} />
      <Button
        onClick={handleDelete}
        variant="destructive"
        size="icon-sm"
        aria-label="Delete user"
        title="Delete user"
      >
        <Trash />
      </Button>
    </RowActions>
  )
}

export const columns: ColumnDef<User>[] = [
  { accessorKey: "firstName", header: "First Name" },
  { accessorKey: "lastName", header: "Last Name" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "location", header: "Location", cell: ({ row }) => locationLabel(row.getValue("location")) },
  {
    accessorKey: "children",
    header: "Children",
    cell: ({ row }) => <ChildrenDialog user={row.original} />
  },
  
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        row.getValue("role") === 'ADMIN'
          ? 'bg-purple-100 text-purple-700'
          : 'bg-blue-100 text-blue-700'
      }`}>
        {row.getValue("role")}
      </span>
    )
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => new Date(row.getValue("createdAt")).toLocaleDateString('en-GB')
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <UserActions user={row.original} />
  }
]