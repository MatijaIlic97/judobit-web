import { TOO_MANY_ATTEMPTS } from "@/lib/auth-limits"
import { BACKEND_URL } from "@/lib/constants"
import { createSession } from "@/lib/session"
import { NextRequest } from "next/server"

// app/api/auth/login/route.ts
export async function POST(request: NextRequest) {
  const body = await request.json()

  const res = await fetch(`${BACKEND_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  // keep the rate limit distinct — "invalid credentials" would make people
  // keep retrying and stay locked out
  if (res.status === 429) return Response.json({ error: TOO_MANY_ATTEMPTS }, { status: 429 })
  if (!res.ok) return Response.json({ error: 'Invalid credentials' }, { status: 401 })

  // Accounts that haven't been set up can't log in — they're claimed through
  // their invite link (/auth/setup) instead.
  const { accessToken, refreshToken, user } = await res.json()
  await createSession({ user, accessToken, refreshToken })
  return Response.json({ success: true, role: user?.role })
}