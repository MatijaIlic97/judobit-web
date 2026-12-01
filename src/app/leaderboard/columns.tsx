"use client"

import { ColumnDef } from "@tanstack/react-table"
import Image from "next/image"
import { locationLabel } from "@/lib/locations"

export type LeaderboardEntry = {
    id: number
    firstName: string
    lastName: string
    picture: string
    location: string
    group: string
    gender: string
    points: number
}

export const columns: ColumnDef<LeaderboardEntry>[] = [
    {
        id: "rank",
        header: "#",
        enableSorting: false,
        cell: ({ row }) => <span className="font-semibold">{row.index + 1}</span>,
    },
    {
        accessorKey: "picture",
        header: "Picture",
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
            <Image
                src={row.getValue("picture")}
                alt={row.original.firstName}
                width={40}
                height={40}
                className="rounded-full object-cover"
            />
        ),
    },
    {
        id: "firstName",
        header: "Name",
        accessorFn: (row) => `${row.firstName} ${row.lastName}`,
        cell: ({ row }) => (
            <span>{row.original.firstName} {row.original.lastName}</span>
        ),
    },
    {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => locationLabel(row.getValue("location")),
    },
    {
        accessorKey: "points",
        header: "Points",
        cell: ({ row }) => (
            <span className="font-bold tabular-nums">{row.getValue("points")}</span>
        ),
    },
]
