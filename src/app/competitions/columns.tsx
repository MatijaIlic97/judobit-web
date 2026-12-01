'use client'

import { ColumnDef } from "@tanstack/react-table"
import { Member } from "../members/columns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ListColumns, Trash } from "react-bootstrap-icons"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { EditCompetitionDialog } from "@/components/ui/editCompetitionDialog"
import { Button } from "@/components/ui/button"
import { RowActions } from "@/components/ui/row-actions"

export type Participant = {
    id: number
    competitionId: number
    memberId: number
    category: string
    member: Member
}

export type Match = {
    id: number
    competitionId: number
    memberId: number
    won: boolean
    opponent: string | null
    points: number
    member: Member
}

export type Competition = {
    id: number
    name: string
    date: string
    location: string | null
    participants: Participant[]
    matches: Match[]
}

function CompetitionDetailsDialog({ competition }: { competition: Competition }) {
    const matchesByMember = (memberId: number) =>
        competition.matches.filter((m) => m.memberId === memberId)

    return (
        <Dialog>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Show competition results"
                title="Show competition results"
            >
                <ListColumns />
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{competition.name} — results</DialogTitle>
                </DialogHeader>
                <div className="divide-y">
                    {competition.participants.length === 0 && (
                        <p className="text-sm text-muted-foreground py-2">No participants.</p>
                    )}
                    {competition.participants.map((p) => {
                        const matches = matchesByMember(p.memberId)
                        const points = matches.reduce((sum, m) => sum + m.points, 0)
                        return (
                            <div key={p.id} className="py-3">
                                <div className="flex justify-between font-semibold">
                                    <span>{p.member.firstName} {p.member.lastName}</span>
                                    <span className="text-sm text-muted-foreground">{p.category} · {points} pts</span>
                                </div>
                                <ul className="mt-1 space-y-1 text-sm">
                                    {matches.length === 0 && (
                                        <li className="text-muted-foreground">No matches recorded.</li>
                                    )}
                                    {matches.map((m) => (
                                        <li key={m.id} className="flex justify-between">
                                            <span>vs {m.opponent || '—'}</span>
                                            <span className="flex gap-3">
                                                <span className={m.won ? 'text-green-600' : 'text-red-600'}>
                                                    {m.won ? 'Won' : 'Lost'}
                                                </span>
                                                <span className="tabular-nums">{m.points} pts</span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )
                    })}
                </div>
            </DialogContent>
        </Dialog>
    )
}

function CompetitionActions({ competition, members }: { competition: Competition, members: Member[] }) {
    const router = useRouter()

    const handleDelete = async () => {
        if (!confirm(`Delete competition "${competition.name}"? This also reverts its leaderboard points.`)) return
        const res = await fetch(`/api/competitions/${competition.id}`, { method: 'DELETE' })
        if (res.ok) {
            toast.success('Competition deleted!')
            router.refresh()
        } else {
            toast.error('Failed to delete competition')
        }
    }

    return (
        <RowActions>
            <CompetitionDetailsDialog competition={competition} />
            <EditCompetitionDialog competition={competition} members={members} />
            <Button
                onClick={handleDelete}
                variant="destructive"
                size="icon-sm"
                aria-label="Delete competition"
                title="Delete competition"
            >
                <Trash />
            </Button>
        </RowActions>
    )
}

export const columns: ColumnDef<Competition>[] = [
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => <CompetitionActions competition={row.original} members={table.options.meta?.members ?? []} />,
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "date",
        enableSorting: true,
        header: "Date",
        cell: ({ row }) => {
            const date = new Date(row.getValue("date"))
            return <span>{date.toLocaleDateString("en-GB", { timeZone: "UTC" })}</span>
        },
    },
    {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => <span>{row.original.location || '—'}</span>,
    },
    {
        id: "participants",
        header: "Participants",
        cell: ({ row }) => <span>{row.original.participants.length}</span>,
    },
    {
        id: "matches",
        header: "Matches",
        cell: ({ row }) => {
            const matches = row.original.matches
            const wins = matches.filter((m) => m.won).length
            return <span>{matches.length} <span className="text-muted-foreground">({wins} won)</span></span>
        },
    },
]
