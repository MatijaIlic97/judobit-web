import { NextRequest, NextResponse } from 'next/server'
import { SignJWT } from 'jose'
import { getSession } from './lib/session'
import { TOO_MANY_ATTEMPTS } from './lib/auth-limits'

const protectedRoutes = ['/members', '/children', '/leaderboard', '/trainings', '/checkin', '/scan', '/competitions', '/payments', '/debt', '/cash-registers', '/promotions', '/users', '/birthdays', '/account', '/profile']
// Routes restricted to specific roles. Anyone else with a session is redirected home.
const roleRestrictedRoutes: { prefix: string; roles: string[] }[] = [
  { prefix: '/cash-registers', roles: ['ADMIN', 'HEAD_TRAINER'] },
]
const BACKEND_URL = process.env.BACKEND_URL

// Refresh slightly before the token actually expires, so a request that is
// already in flight doesn't arrive at the backend with a just-expired token.
const EXPIRY_SKEW_MS = 30_000
// How long a completed refresh stays reusable. A page load fires several
// requests (document, RSC payloads, /api calls) that all carry the *old*
// cookie, because the browser only learns about the new one once the first
// response comes back. They must reuse this result instead of replaying a
// refresh token the backend has already rotated away.
const REFRESH_REUSE_MS = 60_000

type RefreshOutcome =
  | { status: 'refreshed'; accessToken: string; refreshToken: string }
  | { status: 'rejected' }    // backend says this refresh token is no longer valid
  | { status: 'rate-limited' } // backend's rate limiter said 429 — retry after a minute
  | { status: 'unavailable' } // network error or backend fault — not the user's problem

const refreshes = new Map<string, { promise: Promise<RefreshOutcome>; expiresAt: number }>()

/**
 * Single-flight refresh, keyed by the refresh token being spent.
 *
 * Every concurrent request carrying the same expired session shares one call
 * to /auth/refresh. Without this, each request spends the same refresh token:
 * with rotation the first wins and the rest come back 401, which used to clear
 * the cookie and log the user out mid-session.
 */
function refreshSession(refreshToken: string): Promise<RefreshOutcome> {
  const now = Date.now()

  for (const [key, entry] of refreshes) {
    if (entry.expiresAt <= now) refreshes.delete(key)
  }

  const cached = refreshes.get(refreshToken)
  if (cached) return cached.promise

  const promise = (async (): Promise<RefreshOutcome> => {
    try {
      const res = await fetch(`${BACKEND_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })

      if (res.status === 401 || res.status === 403) return { status: 'rejected' }
      if (res.status === 429) return { status: 'rate-limited' }
      if (!res.ok) {
        console.error(`Refresh failed with status ${res.status}`)
        return { status: 'unavailable' }
      }

      const data = await res.json()
      if (!data?.accessToken) {
        console.error('No access token in refresh response:', data)
        return { status: 'unavailable' }
      }

      return {
        status: 'refreshed',
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? refreshToken,
      }
    } catch (err) {
      console.error('Refresh request threw:', err)
      return { status: 'unavailable' }
    }
  })()

  refreshes.set(refreshToken, { promise, expiresAt: now + REFRESH_REUSE_MS })
  // A transient failure should be retried by the next request, not cached.
  void promise.then(outcome => {
    if (outcome.status === 'unavailable' || outcome.status === 'rate-limited') {
      refreshes.delete(refreshToken)
    }
  })

  return promise
}

function clearSession(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/auth/signin', request.url))
  response.cookies.delete('session')
  return response
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Whether a state-changing /api request comes from another site. Browsers
 * send `Origin` on every cross-site (and same-origin) POST/PUT/PATCH/DELETE,
 * so a mismatch means another site is trying to act with this visitor's
 * cookie. The SameSite=Lax cookie already blocks that in current browsers;
 * this is a second layer — the same rule Next applies to Server Actions.
 * No `Origin` at all is a non-browser client, which can't use a visitor's
 * cookie, so it passes.
 */
function isCrossSiteWrite(request: NextRequest) {
  if (SAFE_METHODS.has(request.method)) return false
  const origin = request.headers.get('origin')
  if (!origin) return false
  // behind several proxies x-forwarded-host can be a list; the first is the
  // host the browser used
  const host =
    request.headers.get('x-forwarded-host')?.split(',')[0].trim() ??
    request.headers.get('host')
  try {
    return new URL(origin).host !== host
  } catch {
    return true // unparseable Origin (e.g. "null" from a sandboxed frame)
  }
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname

  if (path.startsWith('/api/') && isCrossSiteWrite(request)) {
    return NextResponse.json({ error: 'Cross-site request blocked' }, { status: 403 })
  }

  const isProtected = protectedRoutes.some(r => path.startsWith(r))

  const session = await getSession()

  // redirect to login if no session on protected route
  if (isProtected && !session) {
    return NextResponse.redirect(new URL('/auth/signin', request.url))
  }

  // enforce role restrictions on sensitive routes (session guaranteed above)
  if (isProtected && session) {
    const role = session.user?.role
    const restriction = roleRestrictedRoutes.find(r => path.startsWith(r.prefix))
    if (restriction && !restriction.roles.includes(role)) {
      const home = role === 'PARENT' || role === 'MEMBER' ? '/leaderboard' : '/members'
      return NextResponse.redirect(new URL(home, request.url))
    }
  }

  if (path === '/auth/signin' && session) {
    // Parents and members don't manage /members — land them on the leaderboard.
    const role = session.user?.role
    const home = role === 'PARENT' || role === 'MEMBER' ? '/leaderboard' : '/members'
    return NextResponse.redirect(new URL(home, request.url))
  }

  if (!session) return NextResponse.next()

  // guard against missing accessToken
  if (!session.accessToken) return clearSession(request)

  let isExpired: boolean
  try {
    const tokenPayload = JSON.parse(
      Buffer.from(session.accessToken.split('.')[1], 'base64').toString()
    )
    isExpired = tokenPayload.exp * 1000 - EXPIRY_SKEW_MS < Date.now()
  } catch (err) {
    // The access token isn't a token we can read — the session is unusable.
    console.error('Could not decode the access token:', err)
    return clearSession(request)
  }

  if (!isExpired) return NextResponse.next()

  const outcome = await refreshSession(session.refreshToken)

  if (outcome.status === 'rejected') {
    console.log('Refresh token rejected, clearing session')
    return clearSession(request)
  }

  if (outcome.status === 'rate-limited') {
    // Carrying on with the expired token would 401, bounce to sign-in, and
    // sign-in would bounce straight back here — a redirect loop. Stop and say
    // why instead. The session is kept, so a reload after the minute works.
    console.warn('Refresh was rate limited, asking the user to retry')
    if (path.startsWith('/api/')) {
      return NextResponse.json({ error: TOO_MANY_ATTEMPTS }, { status: 429 })
    }
    return NextResponse.rewrite(new URL('/too-many-requests', request.url))
  }

  if (outcome.status === 'unavailable') {
    // Keep the session: a backend hiccup shouldn't cost the user their login.
    // Requests made with the stale token will 401 and redirect on their own.
    console.warn('Could not refresh right now, keeping the session')
    return NextResponse.next()
  }

  let newSessionToken: string
  try {
    const secret = new TextEncoder().encode(process.env.SESSION_SECRET_KEY!)
    newSessionToken = await new SignJWT({
      user: session.user,
      accessToken: outcome.accessToken,
      refreshToken: outcome.refreshToken,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(secret)
  } catch (err) {
    console.error('Failed to sign the refreshed session:', err)
    return clearSession(request)
  }

  // Rewrite the request cookie too, so server components rendering *this*
  // request read the refreshed token. `response.cookies.set` only reaches the
  // browser, which would leave this render using the expired one.
  request.cookies.set('session', newSessionToken)
  const response = NextResponse.next({ request })

  response.cookies.set('session', newSessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return response
}

export const config = {
  matcher: [
    '/((?!_next|favicon.ico).*)',
  ],
}
