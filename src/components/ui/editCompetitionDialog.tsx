'use client'

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { Trash } from "react-bootstrap-icons";
import { Pencil } from "lucide-react";
import { Field, FieldGroup } from "./field";
import { Label } from "reactstrap";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Input } from "./input";
import { Button } from "./button";
import { ParticipantsDialog } from "./addTrainingDialog";
import { Competition } from "@/app/competitions/columns";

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

type MatchRow = {
    key: string
    memberId: number | 0
    opponent: string
    won: boolean
}

export function EditCompetitionDialog({ competition, members }: { competition: Competition, members: Member[] }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>(
        competition.participants.map((p) => p.memberId)
    );
    const [categories, setCategories] = useState<Record<number, string>>(
        Object.fromEntries(competition.participants.map((p) => [p.memberId, p.category]))
    );
    const [matches, setMatches] = useState<MatchRow[]>(
        competition.matches.map((m) => ({
            key: crypto.randomUUID(),
            memberId: m.memberId,
            opponent: m.opponent ?? '',
            won: m.won,
        }))
    );

    const toDateLocal = (date: Date) => {
        const offset = date.getTimezoneOffset() * 60000;
        return new Date(date.getTime() - offset).toISOString().substring(0, 10);
    };

    const { register, handleSubmit, control } = useForm<FormData>({
        defaultValues: {
            name: competition.name,
            location: competition.location ?? '',
            date: toDateLocal(new Date(competition.date)),
        },
    });

    const memberName = (id: number) => {
        const m = members.find((mm) => mm.id === id);
        return m ? `${m.firstName} ${m.lastName}` : `#${id}`;
    };

    const selectedMembers = members.filter((m) => selectedMemberIds.includes(m.id));

    const addMatch = () =>
        setMatches((prev) => [
            ...prev,
            { key: crypto.randomUUID(), memberId: selectedMemberIds[0] ?? 0, opponent: '', won: false },
        ]);

    const updateMatch = (key: string, patch: Partial<MatchRow>) =>
        setMatches((prev) => prev.map((m) => (m.key === key ? { ...m, ...patch } : m)));

    const removeMatch = (key: string) =>
        setMatches((prev) => prev.filter((m) => m.key !== key));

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
                matches: matches
                    .filter((m) => m.memberId && selectedMemberIds.includes(m.memberId))
                    .map((m) => ({
                        memberId: m.memberId,
                        opponent: m.opponent || undefined,
                        won: m.won,
                    })),
            };

            const res = await fetch(`/api/competitions/${competition.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to submit');

            setOpen(false);
            router.refresh();
            toast.success('Competition updated successfully!');
        } catch {
            toast.error('Failed to update competition.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Edit competition"
                title="Edit competition"
            >
                <Pencil />
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                <form onSubmit={handleSubmit(onSubmitFunc)}>
                    <DialogHeader>
                        <DialogTitle>Edit Competition</DialogTitle>
                    </DialogHeader>
                    <FieldGroup className="space-y-0 gap-3">
                        <Field>
                            <Label htmlFor="name">Name</Label>
                            <Input {...register('name', { required: true })} id="name" type="text" />
                        </Field>
                        <Field>
                            <Label htmlFor="date">Date</Label>
                            <Controller name="date" control={control} render={({ field }) => (
                                <Input id="date" type="date" value={field.value} onChange={(e) => field.onChange(e.target.value)} />
                            )} />
                        </Field>
                        <Field>
                            <Label htmlFor="location">Location</Label>
                            <Input {...register('location')} id="location" type="text" />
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

                        {/* Matches */}
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <Label>Matches</Label>
                                <Button
                                    type="button"
                                    onClick={addMatch}
                                    disabled={selectedMemberIds.length === 0}
                                >
                                    Add match
                                </Button>
                            </div>
                            {selectedMemberIds.length === 0 && (
                                <p className="text-xs text-muted-foreground">Add participants first.</p>
                            )}
                            {matches.map((m) => (
                                <div key={m.key} className="rounded-md border p-2 flex flex-col gap-2">
                                    <Select
                                        value={m.memberId ? memberName(m.memberId) : ''}
                                        onValueChange={(v) => updateMatch(m.key, { memberId: Number(v) })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Participant" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {selectedMemberIds.map((id) => (
                                                    <SelectItem key={id} value={String(id)}>{memberName(id)}</SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Opponent"
                                            value={m.opponent}
                                            onChange={(e) => updateMatch(m.key, { opponent: e.target.value })}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center gap-2 text-sm">
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4"
                                                checked={m.won}
                                                onChange={(e) => updateMatch(m.key, { won: e.target.checked })}
                                            />
                                            Won
                                        </label>
                                        <Button
                                            type="button"
                                            onClick={() => removeMatch(m.key)}
                                            variant="destructive"
                                            size="icon-sm"
                                            aria-label="Remove match"
                                            title="Remove match"
                                        >
                                            <Trash />
                                        </Button>
                                    </div>
                                </div>
                            ))}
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
