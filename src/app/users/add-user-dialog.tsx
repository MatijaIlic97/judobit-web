// app/users/add-user-dialog.tsx
'use client'
import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { InviteLinkPanel, type Invite } from '@/components/ui/invite-link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { fetchMembers } from '@/lib/actions'
import { Member } from '@/app/members/columns'
import { LOCATION_LABELS, REGISTER_LOCATIONS, locationLabel } from '@/lib/locations'

type FormData = {
    email: string
    firstName: string
    lastName: string
    role: string
    location: string
}

export function AddUserDialog() {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const [members, setMembers] = useState<Member[]>([])
    const [membersLoading, setMembersLoading] = useState(false)
    const [search, setSearch] = useState('')
    const [childrenIds, setChildrenIds] = useState<number[]>([])
    const [memberId, setMemberId] = useState<number | null>(null)
    // set after a successful create — the dialog then shows the invite link
    const [invite, setInvite] = useState<Invite | null>(null)

    const { register, handleSubmit, control, reset, watch } = useForm<FormData>({
        defaultValues: { role: 'TRAINER', location: REGISTER_LOCATIONS[0] }
    })

    const role = watch('role')

    // Load members lazily the first time PARENT or MEMBER is selected.
    useEffect(() => {
        if ((role !== 'PARENT' && role !== 'MEMBER') || members.length > 0 || membersLoading) return
        setMembersLoading(true)
        fetchMembers()
            .then((data) => setMembers(Array.isArray(data) ? data : []))
            .catch(() => toast.error('Failed to load members'))
            .finally(() => setMembersLoading(false))
    }, [role, members.length, membersLoading])

    const toggleChild = (id: number) => {
        setChildrenIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        )
    }

    const filteredMembers = members.filter((m) =>
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(search.toLowerCase())
    )

    const resetAll = () => {
        reset()
        setChildrenIds([])
        setMemberId(null)
        setSearch('')
        setInvite(null)
    }

    const onSubmit = async (data: FormData) => {
        if (data.role === 'MEMBER' && memberId == null) {
            toast.error('Select the member to link this account to')
            return
        }
        setLoading(true)
        try {
            const body =
                data.role === 'PARENT'
                    ? { ...data, childrenIds }
                    : data.role === 'MEMBER'
                        ? { ...data, memberId }
                        : data
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            })
            if (res.status === 409) {
                toast.error('User with this email already exists')
                return
            }
            if (!res.ok) throw new Error('Failed')
            const created = await res.json()
            toast.success('User created!')
            router.refresh()
            // Keep the dialog open on the invite link: it's the only time the
            // backend hands out this token.
            if (created?.setupToken) {
                setInvite({
                    setupToken: created.setupToken,
                    setupTokenExpiresAt: created.setupTokenExpiresAt,
                })
            } else {
                resetAll()
                setOpen(false)
            }
        } catch {
            toast.error('Failed to create user')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetAll() }}>
            <DialogTrigger render={<Button />}>
                Add User
            </DialogTrigger>
            <DialogContent className={invite ? "sm:max-w-md" : "sm:max-w-sm"}>
                {invite ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>User created</DialogTitle>
                            <DialogDescription>
                                Copy the invite link now and send it to the new user.
                            </DialogDescription>
                        </DialogHeader>
                        <InviteLinkPanel invite={invite} />
                        <DialogFooter>
                            <Button type="button" onClick={() => { setOpen(false); resetAll() }}>
                                Done
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Create User</DialogTitle>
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
                                            <SelectItem value="PARENT">Parent</SelectItem>
                                            <SelectItem value="MEMBER">Member</SelectItem>
                                            <SelectItem value="TRAINER">Trainer</SelectItem>
                                            <SelectItem value="HEAD_TRAINER">Head Trainer</SelectItem>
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

                        {role === 'PARENT' && (
                            <div>
                                <Label>Children {childrenIds.length > 0 && `(${childrenIds.length} selected)`}</Label>
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search members..."
                                    className="mb-2"
                                />
                                <div className="max-h-48 overflow-y-auto rounded-md border">
                                    {membersLoading ? (
                                        <p className="p-3 text-sm text-muted-foreground">Loading members...</p>
                                    ) : filteredMembers.length === 0 ? (
                                        <p className="p-3 text-sm text-muted-foreground">No members found</p>
                                    ) : (
                                        filteredMembers.map((m) => (
                                            <label
                                                key={m.id}
                                                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={childrenIds.includes(m.id)}
                                                    onChange={() => toggleChild(m.id)}
                                                />
                                                {m.firstName} {m.lastName}
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {role === 'MEMBER' && (
                            <div>
                                <Label>Linked Member {memberId != null && '(1 selected)'}</Label>
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search members..."
                                    className="mb-2"
                                />
                                <div className="max-h-48 overflow-y-auto rounded-md border">
                                    {membersLoading ? (
                                        <p className="p-3 text-sm text-muted-foreground">Loading members...</p>
                                    ) : filteredMembers.length === 0 ? (
                                        <p className="p-3 text-sm text-muted-foreground">No members found</p>
                                    ) : (
                                        filteredMembers.map((m) => (
                                            <label
                                                key={m.id}
                                                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent cursor-pointer"
                                            >
                                                <input
                                                    type="radio"
                                                    name="linkedMember"
                                                    checked={memberId === m.id}
                                                    onChange={() => setMemberId(m.id)}
                                                />
                                                {m.firstName} {m.lastName}
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Creating...' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
