import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarSeparator,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import Link from "next/link"
import {
    Award,
    Baby,
    Cake,
    CircleUser,
    ClipboardCheck,
    CreditCard,
    Dumbbell,
    HandCoins,
    House,
    Landmark,
    Medal,
    QrCode,
    ShieldUser,
    Trophy,
    User,
    Users,
} from "lucide-react"
import { Logo } from "./logo";
import SignInButton from "./SignInButton";
import { SidebarNavLink } from "./SidebarNavLink";
import { getSession } from "@/lib/session";
import { Role } from "@/lib/type";

export async function AppSidebar() {
    const session = await getSession();
    const role = session?.user?.role;
    // Parents (USER role) get a reduced sidebar: their children, leaderboard, account.
    const isParent = role === Role.PARENT;
    const isMember = role === Role.MEMBER;
    const isStaff = role === Role.ADMIN || role === Role.TRAINER || role === Role.HEAD_TRAINER;
    // Cash registers are limited to admins and head trainers.
    const canViewCashRegister = role === Role.ADMIN || role === Role.HEAD_TRAINER;

    return (
        <Sidebar>
            <SidebarHeader className="flex flex-row items-center gap-2 px-3 py-2">
                <SidebarTrigger />
                <Link href={'/'}>
                    <Logo size="sm" />
                </Link>
            </SidebarHeader>

            <SidebarSeparator />

            <SidebarContent className="gap-0 px-2 py-2">
                {isParent && (
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                <SidebarNavLink href="/children" label="My Children" icon={<Baby />} />
                                <SidebarNavLink href="/scan" label="Training Check-In" icon={<QrCode />} />
                                <SidebarNavLink href="/leaderboard" label="Leaderboard" icon={<Trophy />} />
                                <SidebarNavLink href="/account" label="My Account" icon={<CircleUser />} />
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}
                {isMember && (
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                <SidebarNavLink href="/profile" label="My Profile" icon={<User />} />
                                <SidebarNavLink href="/scan" label="Training Check-In" icon={<QrCode />} />
                                <SidebarNavLink href="/leaderboard" label="Leaderboard" icon={<Trophy />} />
                                <SidebarNavLink href="/account" label="My Account" icon={<CircleUser />} />
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}
                {isStaff && (
                    <>
                        <SidebarGroup>
                            <SidebarGroupLabel>Club</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu className="gap-1">
                                    <SidebarNavLink href="/" label="Home" icon={<House />} exact />
                                    <SidebarNavLink href="/members" label="Members" icon={<Users />} />
                                    <SidebarNavLink href="/leaderboard" label="Leaderboard" icon={<Trophy />} />
                                    <SidebarNavLink href="/birthdays" label="Birthdays" icon={<Cake />} />
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>

                        <SidebarGroup>
                            <SidebarGroupLabel>Training</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu className="gap-1">
                                    <SidebarNavLink href="/trainings" label="Trainings" icon={<Dumbbell />} exact />
                                    <SidebarNavLink href="/trainings/checkins" label="Check-Ins" icon={<ClipboardCheck />} />
                                    <SidebarNavLink href="/competitions" label="Competitions" icon={<Medal />} />
                                    <SidebarNavLink href="/promotions" label="Promotions" icon={<Award />} />
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>

                        <SidebarGroup>
                            <SidebarGroupLabel>Finance</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu className="gap-1">
                                    <SidebarNavLink href="/payments" label="Payments" icon={<CreditCard />} />
                                    <SidebarNavLink href="/debt" label="Debt" icon={<HandCoins />} />
                                    {canViewCashRegister && (
                                        <SidebarNavLink href="/cash-registers" label="Cash Registers" icon={<Landmark />} />
                                    )}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>

                        <SidebarGroup>
                            <SidebarGroupLabel>Administration</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu className="gap-1">
                                    <SidebarNavLink href="/users" label="Users" icon={<ShieldUser />} />
                                    <SidebarNavLink href="/account" label="My Account" icon={<CircleUser />} />
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    </>
                )}
            </SidebarContent>

            <SidebarFooter className="p-2">
                <SignInButton />
            </SidebarFooter>
        </Sidebar>
    )
}
