// app/users/children-dialog.tsx
'use client'
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Users } from 'lucide-react'
import { User } from './columns'

export function ChildrenDialog({ user }: { user: User }) {
    const [open, setOpen] = useState(false)
    const children = user.children ?? []

    return (
        <div className="flex items-center gap-2">
            <span>{children.length}</span>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger
                    disabled={children.length === 0}
                    className="text-blue-500 hover:text-blue-700 disabled:opacity-40 disabled:pointer-events-none"
                >
                    <Users size={18} />
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>
                            Children of {user.firstName} {user.lastName}
                        </DialogTitle>
                    </DialogHeader>
                    <ul className="space-y-1 py-2">
                        {children.map((child) => (
                            <li key={child.id} className="text-sm">
                                {child.firstName} {child.lastName}
                            </li>
                        ))}
                    </ul>
                </DialogContent>
            </Dialog>
        </div>
    )
}
