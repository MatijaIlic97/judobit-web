import { getSession } from "@/lib/session";
import Link from "next/link";
import React from "react";
import { LogIn, LogOut } from "lucide-react";

const SignInButton = async () => {
  const session = await getSession();

  if (!session || !session.user) {
    return (
      <Link
        href={"/auth/signin"}
        className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
      >
        <LogIn className="size-4" />
        <span>Sign In</span>
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent/60 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-sidebar-foreground">
          {session.user.email}
        </p>
        <p className="truncate text-xs tracking-wide text-sidebar-foreground/60 uppercase">
          {session.user.role}
        </p>
      </div>
      <form action="/api/auth/signout" method="post" className="shrink-0">
        <button
          type="submit"
          aria-label="Sign out"
          title="Sign out"
          className="flex size-8 cursor-pointer items-center justify-center rounded-md text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
};

export default SignInButton;
