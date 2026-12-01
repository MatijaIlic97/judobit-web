import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ location: string }> }
) {
  const { location } = await params
  const body = await request.json()
  const res = await authFetch(`${BACKEND_URL}/cash-registers/${encodeURIComponent(location)}/expenses`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return Response.json(data, { status: res.status })
}
