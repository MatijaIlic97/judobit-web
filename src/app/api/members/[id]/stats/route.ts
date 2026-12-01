
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await authFetch(`${BACKEND_URL}/members/${encodeURIComponent(id)}/stats`)
  const data = await res.json()
  return Response.json(data, { status: res.status })
}