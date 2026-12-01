// app/auth/setup/page.tsx
import type { Metadata } from "next"
import { SetupForm } from "./setup-form"

export const metadata: Metadata = {
  title: "Set up your account",
  // The invite token is in the URL — don't hand it to other sites in the
  // Referer header if anything on this page links or loads off-site.
  referrer: "no-referrer",
}

// Landing page for the invite link an admin hands out: /auth/setup?token=…
export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  return <SetupForm token={token ?? ""} />
}
