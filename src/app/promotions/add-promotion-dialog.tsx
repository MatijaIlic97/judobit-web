
'use client'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { LOCATION_LABELS, LOCATIONS, locationLabel } from '@/lib/locations'

type FormData = { date: string, location: string }

const toDateLocal = (date: Date) => {
    const offset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

// Creates an empty promotion. Candidates are added afterwards from the table's
// Edit button, and nobody's belt changes until the promotion is promoted.
export function AddPromotionDialog() {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, reset, control } = useForm<FormData>({
        defaultValues: {
            date: toDateLocal(new Date()),
            location: '',
        }
    })

    const onSubmit = async (data: FormData) => {
        if (!data.location) {
            toast.error('Choose a location')
            return
        }
        setLoading(true)
        try {
            const res = await fetch('/api/promotions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date: data.date, location: data.location }),
            })
            if (!res.ok) throw new Error('Failed')
            toast.success('Promotion created — add the candidates with Edit')
            reset()
            setOpen(false)
            router.refresh()
        } catch {
            toast.error('Failed to create promotion')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
                Add Promotion
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Add Promotion</DialogTitle>
                        <DialogDescription>
                            You&apos;ll pick the members afterwards. Belts only change when you press Promote.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="date">Date</Label>
                            <Input {...register('date')} id="date" type="date" />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="location">Location</Label>
                            <Controller name="location" control={control} render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value} id="location">
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Location">
                                            {(value: string | null) => value ? locationLabel(value) : 'Location'}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {LOCATIONS.map(location => (
                                                <SelectItem key={location} value={location}>
                                                    {LOCATION_LABELS[location]}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            )} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
