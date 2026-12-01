'use client'

import { useState } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Member } from "../members/columns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { PeopleFill, Trash } from "react-bootstrap-icons"
import { ChevronsUp } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { RowData } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { RowActions } from "@/components/ui/row-actions"
import { locationLabel } from "@/lib/locations"
import { EditPromotionDialog } from "./edit-promotion-dialog"
import type { TrainingStats } from "@/lib/training-stats"

export type PromotionEntry = {
    id: number
    fromBelt: string
    toBelt: string
    member: {
        id: number
        firstName: string
        lastName: string
        picture: string
        belt: string
    }
}

export type Promotions = {
    id: number
    location: string
    date: string
    /** null while the promotion is a preliminary list; set once it's applied */
    promotedAt: string | null
    entries: PromotionEntry[]
}

declare module "@tanstack/react-table" {
    interface TableMeta<TData extends RowData> { // eslint-disable-line @typescript-eslint/no-unused-vars
        members?: Member[]
        /** attendance since each member's last promotion, by member id */
        trainingStats?: Record<number, TrainingStats>
    }
}

function PromotionMembersDialog({ entries }: { entries: PromotionEntry[] }) {
    return (
        <Dialog>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Show promoted members"
                title="Show promoted members"
            >
                <PeopleFill />
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Promoted members ({entries.length})</DialogTitle>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto divide-y">
                    {entries.map((entry) => (
                        <Link
                            key={entry.id}
                            href={`/members/${entry.member.id}`}
                            className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-muted"
                        >
                            <Image src={`${entry.member.picture}`}
                                alt={`${entry.member.firstName} ${entry.member.lastName}`} width={40}
                                height={40}
                                className="rounded-full object-cover w-10 h-10" />
                            <span className="min-w-0 flex-1 truncate">{entry.member.firstName} {entry.member.lastName}</span>
                            <span className="shrink-0 text-muted-foreground text-sm">
                                {entry.fromBelt} → {entry.toBelt}
                            </span>
                        </Link>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

function PromotionActions({
    promotion,
    members,
    trainingStats,
}: {
    promotion: Promotions
    members: Member[]
    trainingStats: Record<number, TrainingStats>
}) {
    const router = useRouter()
    const [promoting, setPromoting] = useState(false)
    const isPending = !promotion.promotedAt
    const count = promotion.entries.length

    const handlePromote = async () => {
        if (count === 0) {
            toast.error('Add members with Edit before promoting')
            return
        }
        if (!confirm(`Promote ${count} member${count === 1 ? '' : 's'}? Their belts will be changed.`)) return

        setPromoting(true)
        try {
            const res = await fetch(`/api/promotions/${promotion.id}/promote`, { method: 'POST' })
            if (!res.ok) {
                const data = await res.json().catch(() => null)
                throw new Error(data?.message ?? 'Failed to promote')
            }
            toast.success(`${count} member${count === 1 ? '' : 's'} promoted!`)
            router.refresh()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to promote')
        } finally {
            setPromoting(false)
        }
    }

    const handleDelete = async () => {
        const message = isPending
            ? 'Delete this promotion? No belts have been changed yet.'
            : 'Delete this promotion? Every member on it will be put back to their previous belt.'
        if (!confirm(message)) return
        const res = await fetch(`/api/promotions/${promotion.id}`, { method: 'DELETE' })
        if (res.ok) {
            toast.success('Promotion deleted!')
            router.refresh()
        } else {
            toast.error('Failed to delete Promotion')
        }
    }

    return (
        <RowActions>
            {isPending ? (
                <>
                    <EditPromotionDialog promotion={promotion} members={members} trainingStats={trainingStats} />
                    <Button size="sm" onClick={handlePromote} disabled={promoting}>
                        <ChevronsUp />
                        {promoting ? 'Promoting...' : 'Promote'}
                    </Button>
                </>
            ) : (
                <PromotionMembersDialog entries={promotion.entries} />
            )}
            <Button
                onClick={handleDelete}
                variant="destructive"
                size="icon-sm"
                aria-label="Delete promotion"
                title="Delete promotion"
            >
                <Trash />
            </Button>
        </RowActions>
    )
}

export const columns: ColumnDef<Promotions>[] = [
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => (
            <PromotionActions
                promotion={row.original}
                members={table.options.meta?.members ?? []}
                trainingStats={table.options.meta?.trainingStats ?? {}}
            />
        )
    },
    {
        accessorKey: "date",
        enableSorting: true,
        header: "Date",

        cell: ({ row }) => {
            const date = new Date(row.getValue("date"));
            return <span>{date.toLocaleString("en-GB", { timeZone: "UTC" }).substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => {
            return <span>{locationLabel(row.getValue("location"))}</span>
        }
    },
    {
        id: "status",
        header: "Status",
        // text accessor so the table's search box can find "pending"/"promoted"
        accessorFn: (row) => (row.promotedAt ? "Promoted" : "Pending"),
        cell: ({ row }) =>
            row.original.promotedAt ? (
                <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Promoted
                </span>
            ) : (
                <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                    Pending
                </span>
            ),
    },
    {
        id: "members",
        header: "Members",
        accessorFn: (row) => row.entries.length,
        cell: ({ row }) => {
            const count = row.original.entries.length
            const label = row.original.promotedAt
                ? 'promoted'
                : count === 1 ? 'candidate' : 'candidates'
            return (
                <span className="tabular-nums">
                    {count} <span className="text-muted-foreground">{label}</span>
                </span>
            )
        }
    },
]
