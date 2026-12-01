// app/api/auth/me/route.ts
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

export async function PATCH(request: NextRequest) {
  const body = await request.json()
  const res = await authFetch(`${BACKEND_URL}/auth/me`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return Response.json(data, { status: res.status })
}
