import React from "react";
import Link from "next/link";
import { Logo } from "./logo";
import { SidebarTrigger } from "./sidebar";
import { ModeToggle } from "./mode-toggle";

const AppBar = () => {
  return (
    <div className="items-center ml-auto p-2 shadow flex gap-3 bg-gradient-to-br from-blue-400 to-blue-200 text-white dark:from-blue-900 dark:to-blue-950 px-4 h-14 w-full">
      <SidebarTrigger />
      <Link
        href="/"
        aria-label="Home"
        className="shrink-0 rounded-md focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
      >
        <Logo size="sm" />
      </Link>
      <div className="ml-auto">
        <ModeToggle />
      </div>
    </div>
  );
};

export default AppBar;
