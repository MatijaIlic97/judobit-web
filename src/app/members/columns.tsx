"use client"

import { ColumnDef } from "@tanstack/react-table"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Person, Trash } from "react-bootstrap-icons"
import { EditMemberDialog } from "@/components/ui/editMemberDialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { RowActions } from "@/components/ui/row-actions"
import Link from "next/link"
import { locationLabel } from "@/lib/locations"
export type Member = {
    id: number
    firstName: string
    lastName: string
    dob: string
    startDate: string
    belt: string
    lastPromotion: string
    phoneNumber: string
    location: string
    parentName: string
    parentPhoneNumber: string
    lastPayment: string
    picture: string
    lastMedicalCheck: string
    lastRegistrationDate: string
    weight: number
    group: string
    gender: string
}

function MemberActions({ member }: { member: Member }) {
    const router = useRouter();

    const handleDelete = async () => {
        if (!confirm(`Delete ${member.firstName}?`)) return;
        const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
        if (res.ok) {
            router.refresh();
            toast.success("Member deleted successfully!");
        }
        else {
            toast.error("Failed to delete member");
        }
    }

    return (
        <RowActions>
            <Link
                href={`members/${member.id}`}
                className={buttonVariants({ variant: "outline", size: "icon-sm" })}
                aria-label="View member"
                title="View member"
            >
                <Person />
            </Link>
            <EditMemberDialog key={member.id} member={member} />
            <Button
                onClick={handleDelete}
                variant="destructive"
                size="icon-sm"
                aria-label="Delete member"
                title="Delete member"
            >
                <Trash />
            </Button>
        </RowActions>
    )
}

export const columns: ColumnDef<Member>[] = [
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => <MemberActions member={row.original} />
    },
    {
        accessorKey: "picture",
        header: "Picture",
        enableSorting: false,  // ✅ no sorting on photo
        enableGlobalFilter: false,  // ✅ exclude from search
        cell: ({ row }) => (
            <Image
                src={row.getValue("picture")}
                alt={row.getValue("firstName")}
                width={40}
                height={40}
                className="rounded-full object-cover"
            />
        ),
    },
    {
        accessorKey: "firstName",
         header: "firstName",
    },
    {
        accessorKey: "lastName",
         header: "lastName",
    },
    {
        accessorKey: "dob",
        header: "Date of birth",
        cell: ({ row }) => {
            const date: string = row.getValue('dob');
            return <span>{date.substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "belt",
        header: "Belt",
    },
    {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => locationLabel(row.getValue("location")),
    },
    {
        accessorKey: "group",
        header: "Group",
    },
    {
        accessorKey: "startDate",
        header: "Start Date",
        cell: ({ row }) => {
            const date: string = row.getValue('startDate');
            return <span>{date.substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "lastPromotion",
        header: "Last Promotion",
        cell: ({ row }) => {
            const date: string = row.getValue('lastPromotion');
            return <span>{date.substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "phoneNumber",
        header: "Phone Number",
    },
    {
        accessorKey: "parentName",
        header: "Parent Name",
    },
    {
        accessorKey: "parentPhoneNumber",
        header: "Parent Phone Number",
    },
    {
        accessorKey: "lastPayment",
        header: "Last Payment",
        cell: ({ row }) => {
            const date: string = row.getValue('lastPayment');
            return <span>{date.substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "lastMedicalCheck",
        header: "Last Medical Check",
        cell: ({ row }) => {
            const date: string = row.getValue('lastMedicalCheck');
            return <span>{date.substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "lastRegistrationDate",
        header: "Last Registration Date",
        cell: ({ row }) => {
            const date: string = row.getValue('lastRegistrationDate');
            return <span>{date.substring(0, 10)}</span>
        }
    },
    {
        accessorKey: "weight",
        header: "Weight",
    },
    {
        accessorKey: "gender",
         header: "Gender",
    },
]