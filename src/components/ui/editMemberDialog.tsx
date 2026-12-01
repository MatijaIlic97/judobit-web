'use client';

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { XIcon } from "lucide-react"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pencil } from "react-bootstrap-icons"
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Col, Row } from "reactstrap";
import { toast } from "sonner";
import { useRouter } from 'next/navigation';
import { Member } from "@/app/members/columns";
import { hasPaid } from "@/lib/payments";
import { LOCATION_LABELS, LOCATIONS, locationLabel } from "@/lib/locations";


export function EditMemberDialog({
    member,
    label,
}: {
    member: Member
    /** Render a labelled button instead of the icon-only trigger used in tables. */
    label?: string
}) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [_loading, setLoading] = useState(false);
    const [_error, setError] = useState<string | null>(null);

    const formValues = (m: Member) => ({
        firstName: m.firstName,
        lastName: m.lastName,
        dob: new Date(m.dob).toISOString().substring(0, 10),
        startDate: new Date(m.startDate).toISOString().substring(0, 10),
        belt: m.belt,
        lastPromotion: new Date(m.lastPromotion).toISOString().substring(0, 10),
        phoneNumber: m.phoneNumber,
        location: m.location,
        parentName: m.parentName,
        parentPhoneNumber: m.parentPhoneNumber,
        // lastPayment is left out on purpose: only recording or deleting a
        // payment changes it, so the form shows it but never sends it
        picture: m.picture,
        lastMedicalCheck: new Date(m.lastMedicalCheck).toISOString().substring(0, 10),
        lastRegistrationDate: new Date(m.lastRegistrationDate).toISOString().substring(0, 10),
        weight: m.weight,
        group: m.group,
        gender: m.gender,
    })

    const { register, handleSubmit, reset, control } = useForm<Member>({
        defaultValues: formValues(member),
    });

    // This component stays mounted across router.refresh(), and useForm only
    // reads its defaults once. So load the form from the current member every
    // time the dialog opens — otherwise the second edit would show (and save
    // back) the values from before the first edit.
    const handleOpenChange = (next: boolean) => {
        if (next) reset(formValues(member))
        setOpen(next)
    }


    const onSubmitFunc = async (data: Member) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/members/${member.id}`, {
                method: "PUT",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (res.ok) {
                // the next open reloads the form from the refreshed member
                setOpen(false);
                router.refresh();
                toast.success("Member edited successfully!");
            }
            else {
                throw new Error('Failed to submit');
                toast.error("Failed to edit member");
            }
        }
        catch {
            setError("Edit member error");
            toast.error('Failed to edit member.');
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger
                render={<Button variant="outline" size={label ? "default" : "icon-sm"} />}
                aria-label="Edit member"
                title="Edit member"
            >
                <Pencil />
                {label}
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm max-h-[90vh] !flex flex-col overflow-hidden" showCloseButton={false}>
                <form className="flex flex-col flex-1 min-h-0" onSubmit={handleSubmit(onSubmitFunc)}>
                    <DialogHeader className="flex-row items-center justify-between shrink-0">
                        <DialogTitle>Edit Member</DialogTitle>
                        <DialogClose render={<Button variant="ghost" size="icon-sm" type="button" />}>
                            <XIcon />
                            <span className="sr-only">Close</span>
                        </DialogClose>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto -mx-4 px-4 py-2 min-h-0">
                        <FieldGroup className="space-y-0 gap-3">
                            <Row>
                                <Col>
                                    <Field>
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input {...register('firstName')} id="firstName" />
                                    </Field>
                                </Col>
                                <Col>
                                    <Field>
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input {...register('lastName')} id="lastName" />
                                    </Field>
                                </Col>
                            </Row>
                            <Row>
                                <Col> <Field>
                                    <Label htmlFor="dob">Date of birth</Label>
                                    <Input {...register('dob')} id="dob" type="date" />
                                </Field></Col>
                                <Col><Field>
                                    <Label htmlFor="startDate">Start Date</Label>
                                    <Input {...register('startDate')} id="startDate" type="date" />
                                </Field></Col>
                            </Row>
                            <Row>
                                <Col><Field>
                                    <Label htmlFor="belt">Belt</Label>
                                    <Controller name="belt" control={control} render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value} id='belt'>
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="Belt" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="NO_BELT">No Belt</SelectItem>
                                                    <SelectItem value="WHITE">White</SelectItem>
                                                    <SelectItem value="YELLOW">Yellow</SelectItem>
                                                    <SelectItem value="ORANGE">Orange</SelectItem>
                                                    <SelectItem value="GREEN">Green</SelectItem>
                                                    <SelectItem value="BLUE">Blue</SelectItem>
                                                    <SelectItem value="BROWN">Brown</SelectItem>
                                                    <SelectItem value="BLACK">Black</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    )}
                                    />
                                </Field></Col>
                                <Col> <Field>
                                    <Label htmlFor="lastPromotion">Last Promotion</Label>
                                    <Input {...register('lastPromotion')} id="lastPromotion" type="date" />
                                </Field></Col>
                            </Row>
                            <Row>
                                <Col><Field>
                                    <Label htmlFor="phoneNumber">Phone Number</Label>
                                    <Input {...register('phoneNumber')} id="phoneNumber" />
                                </Field></Col>
                                <Col> <Field>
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

                                </Field></Col>
                            </Row>
                            <Row>
                                <Col><Field>
                                    <Label htmlFor="parentName">Parent Name</Label>
                                    <Input {...register('parentName')} id="parentName" />
                                </Field></Col>
                                <Col> <Field>
                                    <Label htmlFor="parentPhoneNumber">Parent Phone Number</Label>
                                    <Input {...register('parentPhoneNumber')} id="parentPhoneNumber" />
                                </Field></Col>
                            </Row>
                            <Row>
                                <Col><Field>
                                    {/* read-only: set by payments, not by editing */}
                                    <span className="text-sm leading-none font-medium">Last Payment</span>
                                    <p className="text-sm">
                                        {hasPaid(member.lastPayment)
                                            ? new Date(member.lastPayment).toLocaleDateString('en-GB')
                                            : 'Never'}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Changes when a payment is recorded or deleted.
                                    </p>
                                </Field></Col>
                                <Col><Field>
                                    <Label htmlFor="lastRegistrationDate">Last Registration Date</Label>
                                    <Input {...register('lastRegistrationDate')} id="lastRegistrationDate" type="date" />
                                </Field></Col>
                            </Row>
                            <Row>
                                <Col><Field>
                                    <Label htmlFor="lastMedicalCheck">Last Medical Check</Label>
                                    <Input {...register('lastMedicalCheck')} id="lastMedicalCheck" type="date" />
                                </Field></Col>
                                <Col><Field>
                                    <Label htmlFor="weight">Weight</Label>
                                    <Input
                                        {...register('weight', { valueAsNumber: true })}
                                        id="weight"
                                        type="number"
                                        step={1}
                                        min={0}
                                    />
                                </Field></Col>
                            </Row>
                            <Row><Col>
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
                            </Col><Col>
                                    <Field>
                                        <Label htmlFor="gender">Gender</Label>
                                        <Controller name="gender" control={control} render={({ field }) => (
                                            <Select onValueChange={field.onChange} value={field.value} id='gender'>
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Gender" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="M">M</SelectItem>
                                                        <SelectItem value="F">Z</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        )} />
                                    </Field>
                                </Col></Row>
                        </FieldGroup>
                    </div>
                    <DialogFooter>
                        <Button type="submit">Save</Button>
                    </DialogFooter>
                </form>
            </DialogContent>

        </Dialog >
    )
}
