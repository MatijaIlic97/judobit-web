
'use client'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { PlusLg } from 'react-bootstrap-icons'
import { LOCATION_LABELS, LOCATIONS, locationLabel } from '@/lib/locations'

type Member = { id: number; firstName: string; lastName: string; location: string }

type FormData = {
    value: number
    location: string
    date: string
}

const toDateLocal = (date: Date) => {
    const offset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function AddPaymentDialog({ members }: { members: Member[] }) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([])
    const [search, setSearch] = useState('')

    const { register, handleSubmit, control, reset, watch, setValue } = useForm<FormData>({
        defaultValues: {
            date: toDateLocal(new Date()),
            location: "",
        }
    })

    const selectedLocation = watch('location')

    useEffect(() => {
        setSelectedMemberIds([])
        setSearch('')
    }, [selectedLocation])

    useEffect(() => {
        const len = selectedMemberIds.length;
        if (len === 1)
            setValue('value', 5000)
        else if (len === 2)
            setValue('value', 7500)
        else if (len >= 3)
            setValue('value', 9000)
        else
            setValue('value', 0)

    }, [selectedMemberIds, setValue])

    const toggleMember = (id: number) => {
        setSelectedMemberIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        )
    }

    const filteredMembers = members.filter(m => {
        const matchesLocation = selectedLocation ? m.location === selectedLocation : true  // ✅ filter by location
        const matchesSearch = `${m.firstName} ${m.lastName}`.toLowerCase().includes(search.toLowerCase())
        return matchesLocation && matchesSearch
    })

    const onSubmit = async (data: FormData) => {
        if (selectedMemberIds.length === 0) {
            toast.error('Select at least one member')
            return
        }
        setLoading(true)
        try {
            const res = await fetch('/api/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...data,
                    value: Number(data.value),
                    memberIds: selectedMemberIds,
                }),
            })
            if (!res.ok) throw new Error('Failed')
            toast.success('Payment added!')
            reset()
            setSelectedMemberIds([])
            setOpen(false)
            router.refresh()
        } catch {
            toast.error('Failed to add payment')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
                <PlusLg /> Add Payment
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Add Payment</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 py-4">
                        <div>
                            <Label>Date</Label>
                            <Input {...register('date')} type="date" />
                        </div>
                        <div>
                            <Label>Value (RSD)</Label>
                            <Input {...register('value')} type="number" placeholder="Amount" />
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Controller
                                name="location"
                                control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select location">
                                                {(value: string | null) => value ? locationLabel(value) : 'Select location'}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {LOCATIONS.map(l => <SelectItem key={l} value={l}>{LOCATION_LABELS[l]}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                        <div>
                            <Label>Members ({selectedMemberIds.length} selected)</Label>
                            <Input
                                placeholder="Search members..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="mb-2 mt-1"
                            />
                            <div className="max-h-48 overflow-y-auto border rounded-md divide-y">
                                {filteredMembers.map(member => (
                                    <div
                                        key={member.id}
                                        className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-muted"
                                        onClick={() => toggleMember(member.id)}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedMemberIds.includes(member.id)}
                                            onChange={() => toggleMember(member.id)}
                                            onClick={e => e.stopPropagation()}
                                            className="w-4 h-4"
                                        />
                                        <span>{member.firstName} {member.lastName}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Save'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}