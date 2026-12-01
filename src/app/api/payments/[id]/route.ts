import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await authFetch(`${BACKEND_URL}/payments/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return Response.json({}, { status: res.status })
}