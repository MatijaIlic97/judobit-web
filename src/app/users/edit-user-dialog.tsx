// app/users/edit-user-dialog.tsx
'use client'
import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { User } from './columns'
import { Pencil } from 'lucide-react'
import { LOCATION_LABELS, REGISTER_LOCATIONS, locationLabel } from '@/lib/locations'

type FormData = {
    email: string
    firstName: string
    lastName: string
    role: string
    location: string
}

export function EditUserDialog({ user }: { user: User }) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    // `values` (not `defaultValues`) keeps the form in sync with the row's
    // user prop, so reopening always shows the clicked user's info even after
    // the table reorders following an edit.
    const { register, handleSubmit, control } = useForm<FormData>({
        values: {
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            location: user.location,
        }
    })

    const onSubmit = async (data: FormData) => {
        setLoading(true)
        try {
            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })
            if (res.status === 409) {
                toast.error('User with this email already exists')
                return
            }
            if (!res.ok) throw new Error('Failed')
            toast.success('User updated!')
            setOpen(false)
            router.refresh()
        } catch {
            toast.error('Failed to update user')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Edit user"
                title="Edit user"
            >
                <Pencil />
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 py-4">
                        <div>
                            <Label>First Name</Label>
                            <Input {...register('firstName', { required: true })} placeholder="First name" />
                        </div>
                        <div>
                            <Label>Last Name</Label>
                            <Input {...register('lastName', { required: true })} placeholder="Last name" />
                        </div>
                        <div>
                            <Label>Email</Label>
                            <Input {...register('email', { required: true })} type="email" placeholder="Email" />
                        </div>
                        <div>
                            <Label>Role</Label>
                            <Controller
                                name="role"
                                control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="MEMBER">Member</SelectItem>
                                            <SelectItem value="TRAINER">Trainer</SelectItem>
                                            <SelectItem value="ADMIN">Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Controller
                                name="location"
                                control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger>
                                            <SelectValue>{(value: string | null) => locationLabel(value)}</SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {REGISTER_LOCATIONS.map(l => (
                                                <SelectItem key={l} value={l}>{LOCATION_LABELS[l]}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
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
