'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";

export type SidebarNavLinkProps = {
    href: string;
    label: string;
    /**
     * Rendered icon element, e.g. `<Users />`. It has to be an element rather
     * than a component: AppSidebar is a server component, and functions cannot
     * cross the server/client boundary.
     */
    icon: ReactNode;
    /**
     * Match the pathname exactly. Needed for entries whose nested routes have a
     * nav entry of their own (e.g. /trainings vs /trainings/checkins), which
     * would otherwise both light up.
     */
    exact?: boolean;
};

export function SidebarNavLink({ href, label, icon, exact }: SidebarNavLinkProps) {
    const pathname = usePathname();
    const { setOpenMobile, setOpen, isMobile } = useSidebar();

    const isActive = exact
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

    const handleClose = () => {
        if (isMobile) {
            setOpenMobile(false);
        } else {
            setOpen(false);
        }
    };

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                render={<Link href={href} />}
                isActive={isActive}
                onClick={handleClose}
                className={[
                    // the row itself
                    "relative h-9 gap-3 rounded-lg px-3 font-medium",
                    "text-sidebar-foreground/70 transition-colors duration-150",
                    "hover:text-sidebar-foreground data-active:text-sidebar-accent-foreground",
                    // accent bar that grows in on the active row
                    "before:absolute before:left-0 before:top-1/2 before:h-0 before:w-[3px]",
                    "before:-translate-y-1/2 before:rounded-r-full before:bg-blue-600",
                    "before:transition-all before:duration-200 dark:before:bg-blue-400",
                    "data-active:before:h-5",
                    // icon follows the row, and picks up the accent when active
                    "[&_svg]:text-sidebar-foreground/50 [&_svg]:transition-colors",
                    "hover:[&_svg]:text-sidebar-foreground",
                    "data-active:[&_svg]:text-blue-600 dark:data-active:[&_svg]:text-blue-400",
                ].join(" ")}
            >
                {icon}
                <span>{label}</span>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}
