// app/api/auth/setup-password/route.ts
import { TOO_MANY_ATTEMPTS } from "@/lib/auth-limits"
import { BACKEND_URL } from "@/lib/constants"
import { createSession } from "@/lib/session"
import { NextRequest } from "next/server"

// Claims an account from an invite link: the one-time token identifies the
// account, the password becomes its password.
export async function POST(request: NextRequest) {
  const { token, password } = await request.json()

  const res = await fetch(`${BACKEND_URL}/auth/setup-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  })

  const data = await res.json().catch(() => null)

  if (res.status === 429) {
    return Response.json({ error: TOO_MANY_ATTEMPTS }, { status: 429 })
  }
  if (!res.ok) {
    // Nest sends validation failures as an array of messages
    const message = Array.isArray(data?.message) ? data.message.join(', ') : data?.message
    return Response.json({ error: message ?? 'Setup failed' }, { status: res.status })
  }

  const { accessToken, refreshToken, user } = data
  await createSession({ user, accessToken, refreshToken })  // ✅ log in after setup
  return Response.json({ success: true, role: user?.role })
}
