import Image from "next/image"
import Link from "next/link"
import {
  Award,
  Baby,
  ChevronLeft,
  ChevronRight,
  CircleUser,
  CreditCard,
  Dumbbell,
  HandCoins,
  Landmark,
  Medal,
  QrCode,
  Trophy,
  User,
  UserPlus,
  Users,
} from "lucide-react"

import { Logo } from "@/components/ui/logo"
import {
  fetchDebt,
  fetchMembers,
  fetchTrainings,
} from "@/lib/actions"
import { getSession } from "@/lib/session"
import { hasPaid } from "@/lib/payments"
import { Role } from "@/lib/type"
import { cn } from "@/lib/utils"
import {
  DEFAULT_SECTION,
  isLocation,
  locationLabel,
  type Location,
} from "@/lib/locations"
import { SectionSelect } from "../section-select"
import { Suspense } from "react"

type HomeMember = {
  id: number
  firstName: string
  lastName: string
  dob: string
  startDate: string
  lastPayment: string | null
  picture: string
  location: string
  /** this season's points — GET /members includes them */
  points: number
}

type HomeTraining = {
  id: number
  date: string
  members?: { id: number }[]
}

/** Days until the next occurrence of this birthday, or null for an unusable date. */
function daysUntilBirthday(dob: string, today: Date) {
  const born = new Date(dob)
  if (Number.isNaN(born.getTime())) return null

  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  let next = new Date(start.getFullYear(), born.getMonth(), born.getDate())
  if (next < start) {
    next = new Date(start.getFullYear() + 1, born.getMonth(), born.getDate())
  }

  return {
    days: Math.round((next.getTime() - start.getTime()) / 86_400_000),
    date: next,
    turning: next.getFullYear() - born.getFullYear(),
  }
}

/** Member photo, falling back to initials when the record has no picture. */
function Avatar({
  src,
  firstName,
  lastName,
}: {
  src?: string | null
  firstName: string
  lastName: string
}) {
  if (!src) {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
        {firstName.charAt(0)}
        {lastName.charAt(0)}
      </span>
    )
  }

  return (
    <Image
      src={src}
      alt=""
      width={32}
      height={32}
      className="size-8 shrink-0 rounded-full object-cover"
    />
  )
}

function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border bg-card text-card-foreground shadow-sm",
        className
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-wide uppercase">{title}</h2>
        {action}
      </header>
      <div className="flex-1 p-2">{children}</div>
    </section>
  )
}

const CARD_CLASS = "rounded-xl border bg-card p-5 text-card-foreground shadow-sm"
const CARD_LINK_CLASS = "group transition-colors hover:border-blue-500/40 hover:bg-muted/40"
const CARD_ICON_CLASS =
  "flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 transition-colors group-hover:bg-blue-600/15 dark:bg-blue-400/10 dark:text-blue-400"

function StatCard({
  label,
  value,
  hint,
  href,
  icon,
}: {
  label: string
  value: number | string
  hint: string
  href: string
  icon: React.ReactNode
}) {
  return (
    <Link href={href} className={cn(CARD_CLASS, CARD_LINK_CLASS)}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className={CARD_ICON_CLASS}>{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </Link>
  )
}

/**
 * Active members in one section. Not a link like the other stat cards, because
 * it holds its own section picker — a <select> inside an <a> would navigate
 * away the moment you tried to open it.
 */
function ActiveMembersCard({ count, section }: { count: number; section: Location }) {
  return (
    <div className={cn(CARD_CLASS, "flex flex-col")}>
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/members?location=${section}`}
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Active members
        </Link>
        <span className={CARD_ICON_CLASS}>
          <Users className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums">{count}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Trained in the last two months
      </p>
      <div className="mt-3">
        <Suspense fallback={null}>
          <SectionSelect className="w-full" />
        </Suspense>
      </div>
    </div>
  )
}

/** The dashboard's URL state. Each card owns its own params. */
type HomeQuery = {
  section?: string
  newSection?: string
  newMonth?: string
}

/** Link to the dashboard with some params changed and the rest kept. */
function homeHref(query: HomeQuery, updates: HomeQuery) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries({ ...query, ...updates })) {
    if (value) params.set(key, value)
  }
  return `/?${params.toString()}`
}

/** `YYYY-MM`, the format of the `newMonth` param. */
function toMonthParam(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`
}

/** Reads `YYYY-MM`, falling back to today's month for anything else. */
function parseMonthParam(value: string | undefined, today: Date) {
  const match = value?.match(/^(\d{4})-(\d{2})$/)
  const month = match ? Number(match[2]) : 0
  if (match && month >= 1 && month <= 12) {
    return { year: Number(match[1]), month }
  }
  return { year: today.getFullYear(), month: today.getMonth() + 1 }
}

/** The month `delta` months away, rolling over year boundaries. */
function shiftMonth(year: number, month: number, delta: number) {
  const shifted = new Date(year, month - 1 + delta, 1)
  return { year: shifted.getFullYear(), month: shifted.getMonth() + 1 }
}

const MONTH_ARROW_CLASS =
  "flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

/**
 * Members who joined in a given month, for one section. Like the active-members
 * card it holds its own controls, so it isn't a link as a whole.
 */
function NewMembersCard({
  potential,
  enrolled,
  section,
  monthLabel,
  previousHref,
  nextHref,
}: {
  /** Members whose start date falls in the month. */
  potential: number
  /** Of those, how many have paid. Not given for future months. */
  enrolled: number | null
  section: Location
  monthLabel: string
  previousHref: string
  nextHref: string
}) {
  return (
    <div className={cn(CARD_CLASS, "flex flex-col")}>
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/members?location=${section}`}
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          New members
        </Link>
        <span className={CARD_ICON_CLASS}>
          <UserPlus className="size-4" />
        </span>
      </div>
      <div className="mt-3 flex items-end gap-6">
        <div>
          <p className="text-3xl font-bold tabular-nums">{potential}</p>
          <p className="text-xs text-muted-foreground">Potential</p>
        </div>
        {enrolled !== null && (
          <div>
            <p className="text-3xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {enrolled}
            </p>
            <p className="text-xs text-muted-foreground">Enrolled</p>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-1">
        <Link
          href={previousHref}
          scroll={false}
          aria-label="Previous month"
          title="Previous month"
          className={MONTH_ARROW_CLASS}
        >
          <ChevronLeft className="size-4" />
        </Link>
        <span className="truncate text-xs text-muted-foreground">
          Joined in {monthLabel}
        </span>
        <Link
          href={nextHref}
          scroll={false}
          aria-label="Next month"
          title="Next month"
          className={MONTH_ARROW_CLASS}
        >
          <ChevronRight className="size-4" />
        </Link>
      </div>
      <div className="mt-2">
        <Suspense fallback={null}>
          <SectionSelect param="newSection" className="w-full" />
        </Suspense>
      </div>
    </div>
  )
}

function QuickLink({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:border-blue-500/40 hover:bg-muted/40"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </Link>
  )
}

function Hero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string
  title: string
  subtitle: string
  children?: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-400 to-blue-200 p-6 text-blue-950 shadow-sm md:p-10 dark:from-blue-900 dark:to-blue-950 dark:text-white">
      {/* soft highlight so the flat gradient gets some depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-white/20 blur-3xl dark:bg-white/10"
      />
      <div className="relative flex flex-wrap items-center gap-5">
        <Logo size="lg" withText={false} />
        <div className="min-w-0">
          <p className="text-sm text-blue-900/80 dark:text-blue-100">{eyebrow}</p>
          <h1 className="text-3xl text-blue-900/80 font-bold tracking-tight md:text-4xl dark:text-white">{title}</h1>
          <p className="mt-1 text-blue-900/80 dark:text-blue-100">{subtitle}</p>
        </div>
        {children && <div className="ml-auto">{children}</div>}
      </div>
    </section>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col px-4 py-8 md:px-10 md:py-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
    </main>
  )
}

async function StaffHome({
  today,
  section,
  newMembers,
  query,
}: {
  today: Date
  section: Location
  newMembers: { section: Location; year: number; month: number }
  query: HomeQuery
}) {
  const month = today.getMonth() + 1
  const year = today.getFullYear()

  // "Active" means they turned up to at least one training in the last two
  // months, counted per section. That window also covers this month.
  const activeSince = new Date(today)
  activeSince.setMonth(activeSince.getMonth() - 2)

  // Only the trainings the cards need, not every training ever held. The top
  // five come from `members` (which carries this season's points), so the
  // leaderboard isn't fetched separately.
  const [members, trainings, debtors] = await Promise.all([
    fetchMembers() as Promise<HomeMember[]>,
    fetchTrainings({ from: activeSince }) as Promise<HomeTraining[]>,
    fetchDebt(month, year),
  ])

  const inThisMonth = (value: string) => {
    const d = new Date(value)
    return d.getMonth() + 1 === month && d.getFullYear() === year
  }

  const trainingsThisMonth = (trainings ?? []).filter(t => inThisMonth(t.date))
  // Potential new members: everyone in the section who started that month.
  const newMembersCohort = (members ?? []).filter(member => {
    if (!member.startDate || member.location !== newMembers.section) return false
    const started = new Date(member.startDate)
    return (
      started.getFullYear() === newMembers.year &&
      started.getMonth() + 1 === newMembers.month
    )
  })
  // Enrolled: the ones from that cohort who have actually paid. Not shown for
  // future months, where nobody can have enrolled yet.
  const isFutureMonth =
    newMembers.year > year ||
    (newMembers.year === year && newMembers.month > month)
  const enrolledCount = isFutureMonth
    ? null
    : newMembersCohort.filter(member => hasPaid(member.lastPayment)).length
  const previousMonth = shiftMonth(newMembers.year, newMembers.month, -1)
  const nextMonth = shiftMonth(newMembers.year, newMembers.month, 1)
  const checkInsThisMonth = trainingsThisMonth.reduce(
    (total, t) => total + (t.members?.length ?? 0),
    0
  )

  const upcomingBirthdays = (members ?? [])
    .map(member => ({ member, birthday: daysUntilBirthday(member.dob, today) }))
    .filter((entry): entry is { member: HomeMember; birthday: NonNullable<ReturnType<typeof daysUntilBirthday>> } =>
      entry.birthday !== null && entry.birthday.days <= 30
    )
    .sort((a, b) => a.birthday.days - b.birthday.days)
    .slice(0, 5)

  const activeMemberIds = new Set<number>()
  for (const training of trainings ?? []) {
    if (new Date(training.date) < activeSince) continue
    for (const attendee of training.members ?? []) activeMemberIds.add(attendee.id)
  }

  const activeInSection = (members ?? []).filter(
    member => member.location === section && activeMemberIds.has(member.id)
  ).length

  // same order as the backend leaderboard: points, highest first (stable sort,
  // so ties keep the backend's order)
  const topFive = [...(members ?? [])]
    .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
    .slice(0, 5)
  const monthLabel = today.toLocaleDateString("en-GB", { month: "long" })

  return (
    <Shell>
      <Hero
        eyebrow={today.toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
        title="Welcome back"
        subtitle="Here is how the club is doing this month."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ActiveMembersCard count={activeInSection} section={section} />
        <NewMembersCard
          potential={newMembersCohort.length}
          enrolled={enrolledCount}
          section={newMembers.section}
          monthLabel={new Date(newMembers.year, newMembers.month - 1, 1).toLocaleDateString(
            "en-GB",
            { month: "long", year: "numeric" }
          )}
          previousHref={homeHref(query, {
            newMonth: toMonthParam(previousMonth.year, previousMonth.month),
          })}
          nextHref={homeHref(query, {
            newMonth: toMonthParam(nextMonth.year, nextMonth.month),
          })}
        />
        <StatCard
          label="Trainings"
          value={trainingsThisMonth.length}
          hint={`${checkInsThisMonth} check-ins in ${monthLabel}`}
          href="/trainings"
          icon={<Dumbbell className="size-4" />}
        />
        <StatCard
          label="Unpaid"
          value={debtors.length}
          hint={`Trained in ${monthLabel} without paying`}
          href="/debt"
          icon={<HandCoins className="size-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title={`Top of the leaderboard · ${year}`}
          action={
            <Link
              href="/leaderboard"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View all
            </Link>
          }
        >
          {topFive.length ? (
            <ol className="flex flex-col">
              {topFive.map((entry, index) => (
                <li key={entry.id}>
                  <Link
                    href={`/members/${entry.id}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted"
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums",
                        index === 0
                          ? "bg-amber-400/20 text-amber-600 dark:text-amber-400"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {index + 1}
                    </span>
                    <Avatar
                      src={entry.picture}
                      firstName={entry.firstName}
                      lastName={entry.lastName}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {entry.firstName} {entry.lastName}
                    </span>
                    <span className="shrink-0 text-sm font-bold tabular-nums">
                      {entry.points}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No points recorded yet this year.
            </p>
          )}
        </Panel>

        <Panel
          title="Upcoming birthdays"
          action={
            <Link
              href="/birthdays"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View all
            </Link>
          }
        >
          {upcomingBirthdays.length ? (
            <ul className="flex flex-col">
              {upcomingBirthdays.map(({ member, birthday }) => (
                <li key={member.id}>
                  <Link
                    href={`/members/${member.id}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted"
                  >
                    <Avatar
                      src={member.picture}
                      firstName={member.firstName}
                      lastName={member.lastName}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {member.firstName} {member.lastName}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {locationLabel(member.location)} · turning{" "}
                        {birthday.turning}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-xs">
                      <span className="block font-medium">
                        {birthday.days === 0
                          ? "Today"
                          : birthday.days === 1
                            ? "Tomorrow"
                            : `In ${birthday.days} days`}
                      </span>
                      <span className="block text-muted-foreground">
                        {birthday.date.toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No birthdays in the next 30 days.
            </p>
          )}
        </Panel>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Jump to
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <QuickLink href="/trainings" label="Trainings" icon={<Dumbbell className="size-4" />} />
          <QuickLink href="/payments" label="Payments" icon={<CreditCard className="size-4" />} />
          <QuickLink href="/competitions" label="Competitions" icon={<Medal className="size-4" />} />
          <QuickLink href="/promotions" label="Promotions" icon={<Award className="size-4" />} />
          <QuickLink href="/cash-registers" label="Cash Registers" icon={<Landmark className="size-4" />} />
          <QuickLink href="/leaderboard" label="Leaderboard" icon={<Trophy className="size-4" />} />
        </div>
      </section>
    </Shell>
  )
}

function FamilyHome({ today, isParent }: { today: Date; isParent: boolean }) {
  return (
    <Shell>
      <Hero
        eyebrow={today.toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
        title="Welcome back"
        subtitle={
          isParent
            ? "Check your children's progress and mark them present."
            : "Check your progress and mark yourself present."
        }
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {isParent ? (
          <QuickLink href="/children" label="My Children" icon={<Baby className="size-4" />} />
        ) : (
          <QuickLink href="/profile" label="My Profile" icon={<User className="size-4" />} />
        )}
        <QuickLink href="/scan" label="Training Check-In" icon={<QrCode className="size-4" />} />
        <QuickLink href="/leaderboard" label="Leaderboard" icon={<Trophy className="size-4" />} />
        <QuickLink href="/account" label="My Account" icon={<CircleUser className="size-4" />} />
      </div>
    </Shell>
  )
}

function SignedOutHome() {
  return (
    <Shell>
      <Hero
        eyebrow="Judo club management"
        title="JudoBitNext"
        subtitle="Members, trainings, payments and promotions in one place."
      >
        <Link
          href="/auth/signin"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:outline-none dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          Sign in
        </Link>
      </Hero>
    </Shell>
  )
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<HomeQuery>
}) {
  const session = await getSession()
  const role = session?.user?.role
  const today = new Date()

  if (!role) return <SignedOutHome />

  const query = await searchParams
  // Ignore anything that isn't a real section, so a stray query param can't
  // leave a card showing 0 with an empty picker.
  const activeSection = isLocation(query.section) ? query.section : DEFAULT_SECTION
  const newMembersSection = isLocation(query.newSection) ? query.newSection : DEFAULT_SECTION
  const newMembersMonth = parseMonthParam(query.newMonth, today)

  const isStaff =
    role === Role.ADMIN || role === Role.TRAINER || role === Role.HEAD_TRAINER

  if (isStaff) {
    return (
      <StaffHome
        today={today}
        section={activeSection}
        newMembers={{ section: newMembersSection, ...newMembersMonth }}
        query={query}
      />
    )
  }

  return <FamilyHome today={today} isParent={role === Role.PARENT} />
}
