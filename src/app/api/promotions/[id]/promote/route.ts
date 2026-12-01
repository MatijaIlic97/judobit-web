// app/api/promotions/[id]/promote/route.ts
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

// applies the promotion: every member on the list gets their new belt
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await authFetch(`${BACKEND_URL}/promotions/${encodeURIComponent(id)}/promote`, {
    method: 'POST',
  })
  const data = await res.json()
  return Response.json(data, { status: res.status })
}
