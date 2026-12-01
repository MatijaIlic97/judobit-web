
'use client'
import { ColumnDef } from "@tanstack/react-table"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Trash } from "react-bootstrap-icons"
import { Button } from "@/components/ui/button"
import { RowActions } from "@/components/ui/row-actions"
import { locationLabel } from "@/lib/locations"

export type Payment = {
  id: number
  date: string
  value: number
  location: string
  members: { id: number; firstName: string; lastName: string }[]
}

function PaymentActions({ payment }: { payment: Payment }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm('Delete this payment?')) return
    const res = await fetch(`/api/payments/${payment.id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Payment deleted!')
      router.refresh()
    } else {
      toast.error('Failed to delete payment')
    }
  }

  return (
    <RowActions>
      <Button
        onClick={handleDelete}
        variant="destructive"
        size="icon-sm"
        aria-label="Delete payment"
        title="Delete payment"
      >
        <Trash />
      </Button>
    </RowActions>
  )
}

export const columns: ColumnDef<Payment>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("date"))
      return <span>{date.toLocaleDateString('en-GB')}</span>
    }
  },
  {
    accessorKey: "location",
    header: "Location",
    cell: ({ row }) => locationLabel(row.getValue("location")),
  },
  {
    accessorKey: "value",
    header: "Value",
    cell: ({ row }) => <span>{row.getValue("value")} RSD</span>
  },
  {
    accessorKey: "members",
    header: "Members",
    cell: ({ row }) => {
      const members: Payment['members'] = row.getValue("members") ?? []

      if (!members.length) return <span className="text-muted-foreground">—</span>

      return (
        <span className="inline-flex flex-wrap gap-x-1">
          {members.map((m, index) => (
            <span key={m.id} className="whitespace-nowrap">
              <Link
                href={`/members/${m.id}`}
                className="font-medium hover:text-blue-600 hover:underline dark:hover:text-blue-400"
              >
                {m.firstName} {m.lastName}
              </Link>
              {index < members.length - 1 && ','}
            </span>
          ))}
        </span>
      )
    }
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <PaymentActions payment={row.original} />
  }
]