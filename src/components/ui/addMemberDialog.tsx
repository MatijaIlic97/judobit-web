'use client';

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PersonAdd } from "react-bootstrap-icons"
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
import { LOCATION_LABELS, LOCATIONS, locationLabel } from "@/lib/locations";


type FormData = Member;

export function AddMemberDialog({ backendUrl }: { backendUrl: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [_loading, setLoading] = useState(false);
  const [_error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, control } = useForm<FormData>({
    defaultValues: {
      location: '',
      belt: 'WHITE',
      group: '',
      gender: '',
      parentName: '',
      parentPhoneNumber: '',
      weight: 0,
      picture: `${backendUrl}/uploads/x.jpg`,
    }
  });

  const onSubmitFunc = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        console.error('Add member failed:', res.status, errBody);
        throw new Error(errBody?.message ?? 'Failed to submit');
      }

      reset();
      setOpen(false);
      router.refresh();
      toast.success("Member added successfully!");


    }
    catch (err) {
      const message = err instanceof Error ? err.message : "Add member error";
      setError(message);
      toast.error(Array.isArray(message) ? message.join(', ') : message);
    }
    finally {
      setLoading(false);
    }
  }

  const today = new Date().toISOString().substring(0, 10);
  const BCE = '1970-01-01';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PersonAdd /> Add Member
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmitFunc)}>
          <DialogHeader>
            <DialogTitle>Add Member</DialogTitle>
          </DialogHeader>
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
                <Input {...register('dob')} id="dob" type="date" defaultValue={BCE} />
              </Field></Col>
              <Col><Field>
                <Label htmlFor="startDate">Start Date</Label>
                <Input {...register('startDate')} id="startDate" type="date" defaultValue={today} />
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
              <Col><Field>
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
                )}
                />
              </Field>
              </Col>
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
              <Col>
                <Field>
                  <Label htmlFor="weight">Weight</Label>
                  <Input {...register('weight', { valueAsNumber: true })} id="weight" type="number" defaultValue={0} />
                </Field>
              </Col>
              <Col>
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
              </Col>
            </Row>
            <Input {...register('picture')} id="picture" type="hidden" />
            <Input {...register('lastMedicalCheck')} id="lastMedicalCheck" type="hidden" defaultValue={BCE} />
            <Input {...register('lastRegistrationDate')} id="lastRegistrationDate" type="hidden" defaultValue={BCE} />
            <Input {...register('lastPayment')} id="lastPayment" type="hidden" defaultValue={BCE} />
            <Input {...register('lastPromotion')} id="lastPromotion" type="hidden" defaultValue={today} />
          </FieldGroup>
          <DialogFooter>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>

    </Dialog >
  )
}
