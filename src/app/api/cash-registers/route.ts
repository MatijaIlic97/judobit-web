
import { authFetch } from "@/lib/authFetch"
import { BACKEND_URL } from "@/lib/constants"

export async function GET() {
  const res = await authFetch(`${BACKEND_URL}/cash-registers`)
  const data = await res.json()
  return Response.json(data, { status: res.status })
}