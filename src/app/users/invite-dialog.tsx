// app/users/invite-dialog.tsx
'use client'
import { useState } from 'react'
import { Link2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { InviteLinkPanel, type Invite } from '@/components/ui/invite-link'
import type { User } from './columns'

// Issues a new invite link for a user who hasn't set their password yet, e.g.
// when the first one expired or got lost.
export function InviteDialog({ user }: { user: User }) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [invite, setInvite] = useState<Invite | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleOpenChange = (next: boolean) => {
        setOpen(next)
        if (!next) {
            // the link is only shown once — forget it when the dialog closes
            setInvite(null)
            setError(null)
        }
    }

    const handleGenerate = async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch(`/api/users/${user.id}/invite`, { method: 'POST' })
            const data = await res.json().catch(() => null)
            if (res.status === 409) {
                setError('This account has already been set up, so there is nothing to invite. The user can log in with their password.')
                return
            }
            if (!res.ok || !data?.setupToken) throw new Error()
            setInvite(data)
        } catch {
            setError('Failed to create a new invite link.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="New invite link"
                title="New invite link"
            >
                <Link2 />
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Invite link for {user.firstName} {user.lastName}</DialogTitle>
                    {!invite && (
                        <DialogDescription>
                            Creates a new link {user.email} can use to set their password.
                            Any earlier link for this user stops working.
                        </DialogDescription>
                    )}
                </DialogHeader>

                {invite && <InviteLinkPanel invite={invite} />}
                {error && <p className="text-sm text-destructive">{error}</p>}

                <DialogFooter>
                    {invite ? (
                        <Button type="button" onClick={() => handleOpenChange(false)}>Done</Button>
                    ) : (
                        <Button type="button" onClick={handleGenerate} disabled={loading}>
                            {loading ? 'Creating...' : 'Create new link'}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
