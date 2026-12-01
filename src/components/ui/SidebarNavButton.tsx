'use client';

import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar";
import React from "react";

export function SidebarNavButton({ children }: { children: React.ReactNode }) {
    const { setOpenMobile, setOpen, isMobile } = useSidebar();

    const handleClose = () => {
        if (isMobile) {
            setOpenMobile(false);
        } else {
            setOpen(false);
        }
    };

    return <SidebarMenuButton onClick={handleClose}>{children}</SidebarMenuButton>;
}
