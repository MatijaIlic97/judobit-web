// app/members/[id]/page.tsx
import { fetchMemberStats, fetchMyChildren, fetchMyMember } from "@/lib/actions"
import { getSession } from "@/lib/session"
import { notFound, redirect } from "next/navigation"
import Image from "next/image"
import { EditMemberDialog } from "@/components/ui/editMemberDialog"
import type { Member } from "@/app/members/columns"
import { locationLabel } from "@/lib/locations"

export default async function MemberProfile({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const memberId = Number(id)

    const session = await getSession()
    if (!session) redirect('/auth/signin')

    // Admins and trainers can view any member. Parents and members are
    // restricted to their own children / their own profile.
    const role = session.user?.role
    if (role === 'PARENT' || role === 'MEMBER') {
        const allowedIds =
            role === 'PARENT'
                ? (await fetchMyChildren()).map((c) => c.id)
                : [(await fetchMyMember())?.id]

        if (!allowedIds.includes(memberId)) notFound()
    }

    const member = await fetchMemberStats(memberId)

    // Staff can edit the member record; parents and members viewing their own
    // profile cannot.
    const canEdit = role === 'ADMIN' || role === 'TRAINER' || role === 'HEAD_TRAINER'

    return (
        <main className="p-8 max-w-3xl mx-auto">

            {/* header */}
            <div className="flex items-center gap-6 mb-8">
                <Image
                    src={`${member.picture}`}
                    alt={`${member.firstName} ${member.lastName}`}
                    width={100}
                    height={100}
                    unoptimized
                    className="rounded-full object-cover w-24 h-24"
                />
                <div className="min-w-0">
                    <h1 className="text-3xl font-bold">{member.firstName} {member.lastName}</h1>
                    <p className="text-muted-foreground">{member.belt} • {locationLabel(member.location)} • {member.group}</p>
                </div>
                {canEdit && (
                    <div className="ml-auto shrink-0">
                        <EditMemberDialog member={{ ...member, id: memberId } as Member} label="Edit" />
                    </div>
                )}
            </div>

            {/* stats cards */}
            <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-3">
                <StatCard label="This Month" value={member.trainingsThisMonth} />
                <StatCard label="This Year" value={member.trainingsThisYear} />
                <StatCard label="Leaderboard Place" value={member.leaderboardPlace != null ? `#${member.leaderboardPlace}` : 'N/A'} />
                <StatCard label="Season Points" value={member.seasonPoints} />
                <StatCard label="Competition Points" value={member.competitionPoints} />
            </div>

            {/* member details */}
            <div className="rounded-md border divide-y">
                <DetailRow label="Date of Birth" value={new Date(member.dob).toLocaleDateString('en-GB')} />
                <DetailRow label="Start Date" value={new Date(member.startDate).toLocaleDateString('en-GB')} />
                <DetailRow label="Last Promotion" value={new Date(member.lastPromotion).toLocaleDateString('en-GB')} />
                <DetailRow label="Phone" value={member.phoneNumber} />
                <DetailRow label="Weight" value={`${member.weight} kg`} />
                <DetailRow label="Parent" value={`${member.parentName} — ${member.parentPhoneNumber}`} />
                <DetailRow label="Last Medical Check" value={new Date(member.lastMedicalCheck).toLocaleDateString('en-GB')} />
                <DetailRow label="Last Payment" value={new Date(member.lastPayment).toLocaleDateString('en-GB')} />
                <DetailRow label="Last Registration" value={new Date(member.lastRegistrationDate).toLocaleDateString('en-GB')} />
            </div>
        </main>
    )
}

function StatCard({ label, value }: { label: string, value: string | number }) {
    return (
        <div className="rounded-md border p-4 text-center">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
        </div>
    )
}

function DetailRow({ label, value }: { label: string, value: string }) {
    return (
        <div className="flex justify-between px-4 py-3">
            <span className="text-muted-foreground text-sm">{label}</span>
            <span className="font-medium text-sm">{value}</span>
        </div>
    )
}