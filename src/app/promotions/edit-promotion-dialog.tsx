'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Pencil } from 'react-bootstrap-icons'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { BELTS, nextBelt, promotionGoal } from '@/lib/belts'
import { LOCATION_LABELS, LOCATIONS, locationLabel } from '@/lib/locations'
import type { TrainingStats } from '@/lib/training-stats'
import { cn } from '@/lib/utils'
import type { Promotions } from './columns'

export type CandidateMember = {
    id: number
    firstName: string
    lastName: string
    belt: string
    location: string
    group: string
}

type Candidate = { memberId: number, toBelt: string }

const toCandidates = (promotion: Promotions): Candidate[] =>
    promotion.entries.map(entry => ({ memberId: entry.member.id, toBelt: entry.toBelt }))

// Edits the preliminary list of a pending promotion. Saving only stores the
// list — belts change when the promotion is promoted.
export function EditPromotionDialog({
    promotion,
    members,
    trainingStats,
}: {
    promotion: Promotions
    members: CandidateMember[]
    /** attendance since each member's last promotion, by member id */
    trainingStats: Record<number, TrainingStats>
}) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const [candidates, setCandidates] = useState<Candidate[]>(() => toCandidates(promotion))
    const [search, setSearch] = useState('')
    const [filterLocation, setFilterLocation] = useState(promotion.location || 'ALL')
    const [filterGroup, setFilterGroup] = useState('ALL')

    // Start from the saved list every time the dialog opens, so closing it
    // without saving throws the changes away.
    const handleOpenChange = (next: boolean) => {
        if (next) {
            setCandidates(toCandidates(promotion))
            setSearch('')
            setFilterLocation(promotion.location || 'ALL')
            setFilterGroup('ALL')
        }
        setOpen(next)
    }

    const groups = ['ALL', ...Array.from(new Set(members.map(m => m.group)))]

    const filteredMembers = members.filter(m => {
        const matchesSearch = `${m.firstName} ${m.lastName}`.toLowerCase().includes(search.toLowerCase())
        const matchesLocation = filterLocation === 'ALL' || m.location === filterLocation
        const matchesGroup = filterGroup === 'ALL' || m.group === filterGroup
        return matchesSearch && matchesLocation && matchesGroup
    })

    // Closest to their goal first; members whose belt has no goal go last.
    const rows = filteredMembers
        .map(member => {
            const stats = trainingStats[member.id] ?? { attended: 0, held: 0 }
            const goal = promotionGoal(member.belt)
            const progress = goal ? Math.round((stats.attended / goal) * 100) : null
            return { member, stats, goal, progress }
        })
        .sort((a, b) =>
            (b.progress ?? -1) - (a.progress ?? -1) ||
            a.member.lastName.localeCompare(b.member.lastName)
        )

    const toggleMember = (member: CandidateMember) => {
        if (candidates.some(c => c.memberId === member.id)) {
            setCandidates(candidates.filter(c => c.memberId !== member.id))
        } else {
            setCandidates([...candidates, { memberId: member.id, toBelt: nextBelt(member.belt) }])
        }
    }

    const updateBelt = (memberId: number, toBelt: string) => {
        setCandidates(candidates.map(c => c.memberId === memberId ? { ...c, toBelt } : c))
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch(`/api/promotions/${promotion.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ entries: candidates }),
            })
            if (!res.ok) {
                const data = await res.json().catch(() => null)
                throw new Error(data?.message ?? 'Failed to save the list')
            }
            toast.success('Candidate list saved')
            setOpen(false)
            router.refresh()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to save the list')
        } finally {
            setSaving(false)
        }
    }

    const dateLabel = new Date(promotion.date).toLocaleDateString('en-GB', { timeZone: 'UTC' })

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger
                render={<Button variant="outline" size="icon-sm" />}
                aria-label="Edit candidates"
                title="Edit candidates"
            >
                <Pencil />
            </DialogTrigger>
            {/* Header, filters and Save stay put; only the table scrolls (both
                ways), so the dialog fits a phone screen. Height cap: DialogContent. */}
            <DialogContent className="sm:max-w-4xl flex flex-col overflow-hidden">
                <DialogHeader className="shrink-0">
                    <DialogTitle>Candidates ({candidates.length})</DialogTitle>
                    <DialogDescription>
                        {dateLabel} · {locationLabel(promotion.location)}.
                        {' '}Training counts are since each member&apos;s last promotion.
                        {' '}Belts change only when you press Promote.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex min-h-0 min-w-0 flex-col gap-3 py-2">
                    <div className="flex shrink-0 flex-wrap gap-2">
                        <Select value={filterLocation} onValueChange={(v) => setFilterLocation(v ?? 'ALL')}>
                            <SelectTrigger>
                                <SelectValue placeholder="Location">
                                    {(value: string | null) => !value || value === 'ALL' ? 'All Locations' : locationLabel(value)}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Locations</SelectItem>
                                {LOCATIONS.map(l => (
                                    <SelectItem key={l} value={l}>{LOCATION_LABELS[l]}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={filterGroup} onValueChange={(v) => setFilterGroup(v ?? 'ALL')}>
                            <SelectTrigger><SelectValue placeholder="Group" /></SelectTrigger>
                            <SelectContent>
                                {groups.map(g => <SelectItem key={g} value={g}>{g === 'ALL' ? 'All Groups' : g}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>

                    <Input
                        className="shrink-0"
                        placeholder="Search members..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    {/* as wide as the dialog, so the wide table scrolls sideways
                        in here; shrinks in height to leave room for Save */}
                    <div className="max-h-[55vh] min-h-0 min-w-0 overflow-auto overscroll-contain rounded-md border">
                        <table className="w-full caption-bottom text-sm">
                            <TableHeader className="sticky top-0 z-10 bg-background">
                                <TableRow>
                                    <TableHead className="w-10" />
                                    <TableHead>Name</TableHead>
                                    <TableHead>Belt</TableHead>
                                    <TableHead className="text-right" title="Trainings attended since the last promotion">
                                        Attended
                                    </TableHead>
                                    <TableHead className="text-right" title="Trainings held for the member's location and group since the last promotion">
                                        Held
                                    </TableHead>
                                    <TableHead className="text-right" title="Trainings needed since the last promotion for the next belt">
                                        Goal
                                    </TableHead>
                                    <TableHead className="text-right" title="Attended ÷ goal">
                                        Progress
                                    </TableHead>
                                    <TableHead>New belt</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.length ? rows.map(({ member, stats, goal, progress }) => {
                                    const candidate = candidates.find(c => c.memberId === member.id)
                                    const checkboxId = `candidate-${member.id}`
                                    return (
                                        <TableRow key={member.id} data-state={candidate ? 'selected' : undefined}>
                                            <TableCell>
                                                <input
                                                    id={checkboxId}
                                                    type="checkbox"
                                                    checked={!!candidate}
                                                    onChange={() => toggleMember(member)}
                                                    className="w-4 h-4 cursor-pointer"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {/* clicking the name toggles the checkbox too */}
                                                <label htmlFor={checkboxId} className="cursor-pointer font-medium">
                                                    {member.firstName} {member.lastName}
                                                </label>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">{member.belt}</TableCell>
                                            <TableCell className="text-right tabular-nums">{stats.attended}</TableCell>
                                            <TableCell className="text-right tabular-nums">{stats.held}</TableCell>
                                            <TableCell className="text-right tabular-nums">{goal ?? '—'}</TableCell>
                                            <TableCell
                                                className={cn(
                                                    'text-right font-medium tabular-nums',
                                                    progress !== null && progress >= 100 && 'text-emerald-600 dark:text-emerald-400'
                                                )}
                                            >
                                                {progress === null ? '—' : `${progress}%`}
                                            </TableCell>
                                            <TableCell>
                                                {candidate ? (
                                                    <Select
                                                        value={candidate.toBelt}
                                                        onValueChange={(v) => v && updateBelt(member.id, v)}
                                                    >
                                                        <SelectTrigger size="sm" className="w-40" aria-label="New belt">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {BELTS.map(b => (
                                                                <SelectItem key={b} value={b}>{b}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    )
                                }) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-20 text-center text-muted-foreground">
                                            No members match.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </table>
                    </div>
                </div>

                <DialogFooter className="shrink-0">
                    <Button type="button" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : `Save list (${candidates.length})`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
