// app/api/users/[id]/invite/route.ts
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

// New invite link for a user who hasn't set their password yet. Replaces, and
// so invalidates, any earlier link for that user.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await authFetch(`${BACKEND_URL}/users/${encodeURIComponent(id)}/invite`, { method: 'POST' })
  const data = await res.json()
  return Response.json(data, { status: res.status })
}
