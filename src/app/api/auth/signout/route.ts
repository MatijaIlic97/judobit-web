// app/api/auth/signout/route.ts
import { BACKEND_URL } from "@/lib/constants"
import { getSession } from "@/lib/session"
import { NextRequest, NextResponse } from "next/server"

// POST only: a GET sign-out could be triggered by any page (e.g. an <img>).
export async function POST(request: NextRequest) {
  const session = await getSession()

  // Revoke the tokens on the backend, so a copied cookie stops working too.
  // The backend revokes every token of this user, i.e. all their devices.
  if (session?.accessToken) {
    try {
      const res = await fetch(`${BACKEND_URL}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.accessToken}` },
      })
      if (!res.ok) console.warn(`Backend logout returned ${res.status}`)
    } catch (err) {
      // Still sign out locally — a backend hiccup mustn't keep the user in.
      console.error("Backend logout failed:", err)
    }
  }

  // 303 so the browser follows with a GET instead of re-POSTing to "/".
  const response = NextResponse.redirect(new URL("/", request.url), 303)
  response.cookies.delete("session")
  return response
}
