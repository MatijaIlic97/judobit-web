// app/api/auth/change-password/route.ts
import { authFetch } from "@/lib/authFetch"
import { TOO_MANY_ATTEMPTS } from "@/lib/auth-limits"
import { BACKEND_URL } from "@/lib/constants"
import { createSession } from "@/lib/session"
import { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  const body = await request.json()
  const res = await authFetch(`${BACKEND_URL}/auth/change-password`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (res.status === 429) {
    return Response.json({ error: TOO_MANY_ATTEMPTS }, { status: 429 })
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) return Response.json(data, { status: res.status })

  // Changing the password revokes every existing token, this device's
  // included, and hands back a fresh set. Store them in the session or this
  // device is logged out on its next request. They go into the httpOnly
  // cookie only — never back to the browser.
  // (A backend from before this change sends no tokens and revokes nothing —
  // keep the current session then rather than overwrite it with blanks.)
  const { accessToken, refreshToken, user } = data
  if (accessToken && refreshToken && user) {
    await createSession({ user, accessToken, refreshToken })
  }
  return Response.json({ success: true })
}
