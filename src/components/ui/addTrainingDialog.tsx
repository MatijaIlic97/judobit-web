'use client'

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { PlusLg } from "react-bootstrap-icons";
import { Field, FieldGroup } from "./field";
import { Label } from "reactstrap";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Input } from "./input";
import { Button } from "./button";
import Image from "next/image";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";
import { LOCATION_LABELS, LOCATIONS, locationLabel } from "@/lib/locations";

type Member = {
    id: number
    firstName: string
    lastName: string
    picture: string
    belt: string
    location: string
    group: string
    lastPayment: string
}

type FormData = {
    id: number
    location: string
    date: string
    description: string
    group: string
    memberIDs: number[]
}

export function ParticipantsDialog({
    members,
    selectedIds,
    onChange,
    defaultLocation,
    defaultGroup,
}: {
    members: Member[]
    selectedIds: number[]
    onChange: (ids: number[]) => void
    defaultLocation?: string
    defaultGroup?: string
}) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [filterBelt, setFilterBelt] = useState('ALL')
    const [filterLocation, setFilterLocation] = useState(defaultLocation || 'ALL')
    const [filterGroup, setFilterGroup] = useState(defaultGroup || 'ALL')
    // member id -> date of the most recent training they attended
    const [lastTrainings, setLastTrainings] = useState<Record<number, string> | null>(null)

    // Fetched on first open rather than up front: the list is only needed once
    // the dialog is actually shown.
    useEffect(() => {
        if (!open || lastTrainings) return
        let cancelled = false
        fetch('/api/members/last-trainings')
            .then(res => (res.ok ? res.json() : {}))
            .then(data => { if (!cancelled) setLastTrainings(data) })
            .catch(() => { if (!cancelled) setLastTrainings({}) })
        return () => { cancelled = true }
    }, [open, lastTrainings])

    const toggleMember = (id: number) => {
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter(i => i !== id))  // uncheck
        } else {
            onChange([...selectedIds, id])               // check
        }
    }

    const filteredMembers = members.filter(member => {
        const matchesSearch =
            member.firstName.toLowerCase().includes(search.toLowerCase()) ||
            member.lastName.toLowerCase().includes(search.toLowerCase())
        const matchesBelt = filterBelt === 'ALL' || member.belt === filterBelt
        const matchesLocation = filterLocation === 'ALL' || member.location === filterLocation
        const matchesGroup = filterGroup === 'ALL' || member.group === filterGroup
        return matchesSearch && matchesBelt && matchesLocation && matchesGroup
    })

    // Most recently active members first; members who have never trained go
    // last, alphabetically.
    const sortedMembers = [...filteredMembers].sort((a, b) => {
        const aLast = lastTrainings?.[a.id]
        const bLast = lastTrainings?.[b.id]
        if (aLast && bLast) {
            const diff = new Date(bLast).getTime() - new Date(aLast).getTime()
            if (diff !== 0) return diff
        } else if (aLast !== bLast) {
            return aLast ? -1 : 1
        }
        return a.lastName.localeCompare(b.lastName)
    })

    const belts = ['ALL', ...Array.from(new Set(members.map(m => m.belt)))];
    const locations = ['ALL', ...Array.from(new Set(members.map(m => m.location)))]
    const groups = ['ALL', ...Array.from(new Set(members.map(m => m.group)))]


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button variant="secondary" />}>
                Add Participants ({selectedIds.length} selected)
            </DialogTrigger>
            <DialogContent className="sm:max-w-md max-h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Select Participants ({selectedIds.length} selected)</DialogTitle>
                </DialogHeader>
                {/* search and filters */}
                <div className="flex flex-col gap-2">
                    <Input
                        placeholder="Search by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="flex gap-2">
                        <Select value={filterBelt} onValueChange={(v) => setFilterBelt(v ?? "ALL")}>
                            <SelectTrigger>
                                <SelectValue placeholder="Belt" />
                            </SelectTrigger>
                            <SelectContent>
                                {belts.map(belt => (
                                    <SelectItem key={belt} value={belt}>
                                        {belt === 'ALL' ? 'All Belts' : belt}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={filterLocation} onValueChange={(v) => setFilterLocation(v ?? "ALL")}>
                            <SelectTrigger>
                                <SelectValue placeholder="Location">
                                    {(value: string | null) => !value || value === 'ALL' ? 'All Locations' : locationLabel(value)}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {locations.map(loc => (
                                    <SelectItem key={loc} value={loc}>{loc === 'ALL' ? 'All Locations' : locationLabel(loc)}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={filterGroup} onValueChange={(v) => setFilterGroup(v ?? "ALL")}>
                            <SelectTrigger><SelectValue placeholder="Group" /></SelectTrigger>
                            <SelectContent>
                                {groups.map(group => (
                                    <SelectItem key={group} value={group}>{group === 'ALL' ? 'All Groups' : group}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* table */}
                <div className="overflow-y-auto flex-1 min-h-0 rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10"></TableHead>
                                <TableHead className="w-12">Photo</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Last Training</TableHead>
                                <TableHead>Last Payment</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedMembers.length > 0 ? sortedMembers.map((member) => (
                                <TableRow
                                    key={member.id}
                                    className="cursor-pointer"
                                    onClick={() => toggleMember(member.id)}  // ✅ click row to toggle
                                >
                                    <TableCell>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(member.id)}
                                            onChange={() => toggleMember(member.id)}
                                            className="w-4 h-4"
                                            onClick={e => e.stopPropagation()}  // prevent double toggle
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Image
                                            src={`${member.picture}`}
                                            alt={`${member.firstName} ${member.lastName}`}
                                            width={36}
                                            height={36}
                                            unoptimized
                                            className="rounded-full object-cover w-9 h-9"
                                        />
                                    </TableCell>
                                    <TableCell>{member.firstName} {member.lastName}</TableCell>
                                    <TableCell>
                                        {lastTrainings?.[member.id]?.substring(0, 10) ?? '—'}
                                    </TableCell>
                                    <TableCell>{member.lastPayment.substring(0,10)}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        No members found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <DialogFooter>
                    <Button type="button" onClick={() => setOpen(false)}>
                        Confirm ({selectedIds.length} selected)
                    </Button>
                </DialogFooter>

            </DialogContent>
        </Dialog>
    )
}

export function AddTrainingDialog({ members }: { members: Member[] }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [_loading, setLoading] = useState(false);
    const [_error, setError] = useState<string | null>(null)
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([])

    const toDateTimeLocal = (date: Date) => {
        const localDate = new Date(date);
        const offset = localDate.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(localDate.getTime() - offset).toISOString().substring(0, 16);
        return adjustedDate;
    }

    const { register, handleSubmit, reset, watch, control } = useForm<FormData>({
        defaultValues: {
            location: '',
            description: '',
            group: '',
            date: toDateTimeLocal(new Date()),
            memberIDs: [],
        }
    });

    const selectedLocation = watch('location');
    const selectedGroup = watch('group');

    const onSubmitFunc = async (data: FormData) => {
        setLoading(true);
        setError(null);
        try {
            const localDate = new Date(data.date);
            const offset = localDate.getTimezoneOffset() * 60000;
            const adjustedDate = new Date(localDate.getTime() - offset).toISOString();

            const payload = {
                ...data,
                date: adjustedDate,
                memberIDs: selectedMemberIds,
            };

            const res = await fetch('api/trainings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to submit');

            reset();
            setSelectedMemberIds([])
            setOpen(false);
            router.refresh();
            toast.success("Training added successfully!");


        }
        catch {
            setError("Add Training error");
            toast.error('Failed to add Training.');
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
                <PlusLg /> Add Training
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
                <form onSubmit={handleSubmit(onSubmitFunc)}>
                    <DialogHeader>
                        <DialogTitle>Add Training</DialogTitle>
                    </DialogHeader>
                    <FieldGroup className="space-y-0 gap-3">
                        <Field>
                            <Label htmlFor="location">Location</Label>
                            <Controller name="location" control={control} render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value} id='location' >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Location">{(value: string | null) => value ? locationLabel(value) : "Location"}</SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {LOCATIONS.map(l => <SelectItem key={l} value={l}>{LOCATION_LABELS[l]}</SelectItem>)}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            )} />
                        </Field>
                        <Field>
                            <Label htmlFor="group">Group</Label>
                            <Controller name="group" control={control} render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value} id='group' >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="JUDOCULJAK">Judoculjak</SelectItem>
                                            <SelectItem value="JUDO1">Judo 1</SelectItem>
                                            <SelectItem value="JUDO2">Judo 2</SelectItem>
                                            <SelectItem value="JUDO3">Judo 3</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            )} />
                        </Field>
                        <Field>
                            <Label htmlFor="date">Date</Label>
                            <Controller name="date" control={control} render={({ field }) => (
                                <Input id="date" type="datetime-local" value={field.value} onChange={(e) => field.onChange(e.target.value)} />
                            )} />
                        </Field>
                        <Field>
                            <Label htmlFor="description">Description</Label>
                            <Input {...register('description')} id="description" type="text" />
                        </Field>
                        <ParticipantsDialog
                            key={`${selectedLocation}-${selectedGroup}`}
                            members={members}
                            selectedIds={selectedMemberIds}
                            onChange={setSelectedMemberIds}
                            defaultLocation={selectedLocation}
                            defaultGroup={selectedGroup}
                        />
                    </FieldGroup>
                    <DialogFooter>
                        <Button type="submit">Save</Button>
                    </DialogFooter>
                </form>
            </DialogContent>

        </Dialog >
    )
}