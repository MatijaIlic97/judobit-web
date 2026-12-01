// app/api/promotions/route.ts
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

export async function GET() {
  const res = await authFetch(`${BACKEND_URL}/promotions`)
  const data = await res.json()
  return Response.json(data, { status: res.status })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const res = await authFetch(`${BACKEND_URL}/promotions`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return Response.json(data, { status: res.status })
}