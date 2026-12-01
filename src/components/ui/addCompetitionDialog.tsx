'use client'

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { PlusLg } from "react-bootstrap-icons";
import { Field, FieldGroup } from "./field";
import { Label } from "reactstrap";
import { Input } from "./input";
import { Button } from "./button";
import { ParticipantsDialog } from "./addTrainingDialog";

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
    name: string
    location: string
    date: string
}

export function AddCompetitionDialog({ members }: { members: Member[] }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
    const [categories, setCategories] = useState<Record<number, string>>({});

    const toDateLocal = (date: Date) => {
        const offset = date.getTimezoneOffset() * 60000;
        return new Date(date.getTime() - offset).toISOString().substring(0, 10);
    };

    const { register, handleSubmit, reset, control } = useForm<FormData>({
        defaultValues: {
            name: '',
            location: '',
            date: toDateLocal(new Date()),
        },
    });

    const selectedMembers = members.filter((m) => selectedMemberIds.includes(m.id));

    const resetAll = () => {
        reset();
        setSelectedMemberIds([]);
        setCategories({});
    };

    const onSubmitFunc = async (data: FormData) => {
        if (selectedMemberIds.length === 0) {
            toast.error('Add at least one participant.');
            return;
        }
        if (selectedMemberIds.some((id) => !categories[id]?.trim())) {
            toast.error('Every participant needs a category.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: data.name,
                location: data.location || undefined,
                date: new Date(data.date).toISOString(),
                participants: selectedMemberIds.map((id) => ({
                    memberId: id,
                    category: categories[id].trim(),
                })),
                matches: [],
            };

            const res = await fetch('/api/competitions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to submit');

            resetAll();
            setOpen(false);
            router.refresh();
            toast.success('Competition added successfully!');
        } catch {
            toast.error('Failed to add competition.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
                <PlusLg /> Add Competition
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                <form onSubmit={handleSubmit(onSubmitFunc)}>
                    <DialogHeader>
                        <DialogTitle>Add Competition</DialogTitle>
                    </DialogHeader>
                    <FieldGroup className="space-y-0 gap-3">
                        <Field>
                            <Label htmlFor="name">Name</Label>
                            <Input {...register('name', { required: true })} id="name" type="text" placeholder="e.g. Belgrade Open" />
                        </Field>
                        <Field>
                            <Label htmlFor="date">Date</Label>
                            <Controller name="date" control={control} render={({ field }) => (
                                <Input id="date" type="date" value={field.value} onChange={(e) => field.onChange(e.target.value)} />
                            )} />
                        </Field>
                        <Field>
                            <Label htmlFor="location">Location</Label>
                            <Input {...register('location')} id="location" type="text" placeholder="e.g. Belgrade Arena" />
                        </Field>

                        {/* Participants */}
                        <div className="flex flex-col gap-2">
                            <Label>Participants</Label>
                            <ParticipantsDialog
                                members={members}
                                selectedIds={selectedMemberIds}
                                onChange={setSelectedMemberIds}
                            />
                            {selectedMembers.length > 0 && (
                                <div className="rounded-md border divide-y">
                                    {selectedMembers.map((m) => (
                                        <div key={m.id} className="flex items-center justify-between gap-2 p-2">
                                            <span className="text-sm">{m.firstName} {m.lastName}</span>
                                            <Input
                                                className="w-32"
                                                placeholder="Category"
                                                value={categories[m.id] ?? ''}
                                                onChange={(e) =>
                                                    setCategories((prev) => ({ ...prev, [m.id]: e.target.value }))
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </FieldGroup>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Save</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
