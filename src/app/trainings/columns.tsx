'use client'

import { ColumnDef } from "@tanstack/react-table"
import { Member } from "../members/columns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { PeopleFill, QrCode, Trash } from "react-bootstrap-icons"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { EditTrainingDialog } from "@/components/ui/editTrainingDialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { RowActions } from "@/components/ui/row-actions"
import { RowData } from "@tanstack/react-table"
import { locationLabel } from "@/lib/locations"

export type Training = {
    id: number
    location: string
    date: string
    description: string
    group: string
    members: Member[]
}

declare module "@tanstack/react-table" {
    interface TableMeta<TData extends RowData> { // eslint-disable-line @typescript-eslint/no-unused-vars
        members?: Member[]
    }
}

function MembersDialog({ members }: { members: Member[] }) {
    return (
        <Dialog>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Show members present"
                title="Show members present"
            >
                <PeopleFill />
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Members Present ({members.length})</DialogTitle>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto divide-y">
                    {members.map((member) => (
                        <Link
                            key={member.id}
                            href={`/members/${member.id}`}
                            className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <Image src={`${member.picture}`}
                                alt={`${member.firstName} ${member.lastName}`} width={40}
                                height={40}
                                className="rounded-full object-cover w-10 h-10" />

                            <span className="min-w-0 flex-1 truncate">{member.firstName} {member.lastName}</span>
                            <span className="text-muted-foreground shrink-0 text-sm">{member.belt}</span>
                        </Link>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

function TrainingActions({ training, members }: { training: Training, members: Member[] }) {
    const router = useRouter()

    const handleDelete = async () => {
        if (!confirm(`Delete this training?`)) return
        const res = await fetch(`/api/trainings/${training.id}`, { method: 'DELETE' })
        if (res.ok) {
            toast.success('Training deleted!')
            router.refresh()
        } else {
            toast.error('Failed to delete training')
        }
    }

    return (
        <RowActions>
            <Link
                href="/trainings/checkins"
                className={buttonVariants({ variant: "outline", size: "icon-sm" })}
                aria-label="Show check-in QR codes"
                title="Show check-in QR codes"
            >
                <QrCode />
            </Link>
            <EditTrainingDialog key={training.id} training={training} members={members} />
            <Button
                onClick={handleDelete}
                variant="destructive"
                size="icon-sm"
                aria-label="Delete training"
                title="Delete training"
            >
                <Trash />
            </Button>
        </RowActions>
    )
}

export const columns: ColumnDef<Training>[] = [
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => <TrainingActions training={row.original} members={table.options.meta?.members ?? []} />
    },
    {
        accessorKey: "date",
        enableSorting: true,
        header: "Date",

        cell: ({ row }) => {
            const date = new Date(row.getValue("date"));
            return <span>{date.toLocaleString("en-GB", { timeZone: "UTC" }).substring(0, 17)}</span>
        }
    },
    {
        accessorKey: "group",
        header: "Group",
    },
    {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => locationLabel(row.getValue("location")),
    },
    {
        accessorKey: "description",
        header: "Description",
    },
    {
        accessorKey: "members",
        header: "Members Present",
        cell: ({ row }) => {
            const members: Member[] = row.getValue("members");
            return (
                <div className="flex items-center gap-2">
                    <MembersDialog members={members} />
                    <span>{members.length}</span>
                </div>
            )
        }
    },

]