'use client'

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import {  } from "react-bootstrap-icons";
import { Field, FieldGroup } from "./field";
import { Label } from "reactstrap";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Input } from "./input";
import { Button } from "./button";
import { ParticipantsDialog } from "./addTrainingDialog";
import { Training } from "@/app/trainings/columns";
import { Pencil } from "lucide-react";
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



export function EditTrainingDialog({ training, members }: {
    training: Training
    members: Member[]
}) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [_loading, setLoading] = useState(false);
    const [_error, setError] = useState<string | null>(null)
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>(training.members.map(m => m.id))

    const toDateTimeLocal = (date: Date) => {
        return new Date(date.getTime()).toISOString().slice(0, 16);
    }

    const formValues = (t: Training) => ({
        location: t.location,
        description: t.description,
        group: t.group,
        date: toDateTimeLocal(new Date(t.date)),
    })

    const { register, handleSubmit, reset, watch, control, formState: { } } = useForm<FormData>({
        defaultValues: formValues(training),
    });

    // This component stays mounted across router.refresh(), and useState /
    // useForm only read their initial values once. So load the form from the
    // current training every time the dialog opens — otherwise the second edit
    // shows stale (or cleared) values.
    const handleOpenChange = (next: boolean) => {
        if (next) {
            reset(formValues(training))
            setSelectedMemberIds(training.members.map(m => m.id))
        }
        setOpen(next)
    }


    const selectedLocation = watch('location')  // ✅ same as AddTrainingDialog
    const selectedGroup = watch('group')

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

            const res = await fetch(`/api/trainings/${training.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to submit');

            toast.success("Training edited successfully!");
            // the next open reloads the form from the refreshed training
            setOpen(false);
            router.refresh();
        }
        catch {
            setError("Edit Training error");
            toast.error('Failed to edit Training.');
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Edit training"
                title="Edit training"
            >
                <Pencil />
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
                <form onSubmit={handleSubmit(onSubmitFunc)}>
                    <DialogHeader>
                        <DialogTitle>Edit Training</DialogTitle>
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
                            <Label htmlFor="date">Date</Label>
                            <Controller name="date" control={control} render={({ field }) => (
                                <Input id="date" type="datetime-local" value={field.value} onChange={(e) => field.onChange(e.target.value)} />
                            )} />
                        </Field>
                        <Field>
                            <Label htmlFor="description">Description</Label>
                            <Input {...register('description')} id="description" type="text" />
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
                        <ParticipantsDialog
                            members={members}
                            selectedIds={selectedMemberIds}
                            onChange={setSelectedMemberIds}
                            defaultGroup={selectedGroup}
                            defaultLocation={selectedLocation}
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