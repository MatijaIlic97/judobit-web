import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"
import { NextRequest } from "next/server"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ location: string }> }
) {
  const { location } = await params
  const { searchParams } = request.nextUrl
  const month = searchParams.get('month')
  const year = searchParams.get('year')

  const query = new URLSearchParams()
  if (month) query.set('month', month)
  if (year) query.set('year', year)

  const url = `${BACKEND_URL}/cash-registers/${encodeURIComponent(location)}${query.toString() ? `?${query}` : ''}`
  const res = await authFetch(url)
  const data = await res.json()
  return Response.json(data, { status: res.status })
}
