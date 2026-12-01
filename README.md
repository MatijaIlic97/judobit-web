# JudoBit Web

The web app for **JudoBit**, a management app built for and used by a judo club
with four training locations. Trainers run attendance, payments, belt
promotions and competitions from it. Parents and members check in to training
by scanning a QR code and follow their progress on a season leaderboard.

Built with **Next.js 16** (App Router), **React 19** and **TypeScript**. It talks
to the [JudoBit API](https://github.com/MatijaIlic97/judobit-api) (NestJS,
Prisma, PostgreSQL).

## Features

What each person sees depends on their role. The API enforces every
permission; the app shows each role only what it can use.

**Staff (admin, head trainer, trainer)**

- **Dashboard:**
  - active members per location (trained in the last two months);
  - new members per month: who joined, and who has paid;
  - trainings and check-ins this month, and the number of unpaid members;
  - the top of the leaderboard and upcoming birthdays.
- **Members:** filter by location, group, belt and gender. Search, edit, and
  open a profile with each member's season stats.
- **Trainings:** record attendance. Each training gets a live QR code for
  self check-in, valid for 45 minutes, with a countdown.
- **Belt promotions:** draft a list of candidates, review each one's
  trainings since their last promotion against the goal for their belt, then
  promote everyone in one step.
- **Competitions:** participants by category. Results feed the season
  leaderboard.
- **Payments and debt:**
  - payments are shown month by month, with daily and monthly totals;
  - a debt view lists who trained in a month without paying, with grace
    rules for new members.
- **Cash registers** (admin, head trainer): monthly balance, payments,
  expenses and other revenue for each location.
- **User accounts** (admin): create an account and hand over a one-time invite
  link (valid 7 days), with which the new user sets their own password.

**Parents and members**

- Check in themselves, or their children, by scanning the training's QR code
  with the in-app camera scanner.
- Their own or their children's profile and stats, and the season leaderboard.
- Account settings and password change.

Dark mode follows the system setting and can be toggled.

## Security

The app was audited and hardened alongside the API. On the web side:

- **Tokens never reach the browser.** The API's access and refresh tokens live
  only in a signed, `httpOnly`, `SameSite=Lax` session cookie. The session code
  is `server-only`, and nothing returns tokens to client JavaScript.
- **Token refresh in one place.** `src/proxy.ts` refreshes an expiring access
  token once per session, even when a page fires several requests at the same
  moment. It hands the new token to the page being rendered, so requests never
  replay a refresh token the API has already rotated. This fixed users being
  logged out at random.
- **Request checks:**
  - state-changing `/api` requests from another site are rejected;
  - sign-out is POST-only and revokes the tokens on the API;
  - URL parameters are encoded before they're forwarded to the API.
- **Security headers:**
  - framing is denied (clickjacking);
  - `nosniff` and a strict `Referrer-Policy`;
  - `Permissions-Policy`: camera only for this site;
  - HSTS in production;
  - no `X-Powered-By`.
- **QR check-in:** each training's QR link carries a per-training secret that
  the API requires, so knowing a training's ID isn't enough to check in from
  home. The scanner accepts only this app's check-in links and drops
  everything else from the scanned URL.
- **Invite links:** the setup page sends no `Referer`, so the one-time token in
  its URL doesn't leak to other sites.
- **Rate limits:** when the API's rate limiter answers, users get a clear
  "try again in a minute" message instead of a redirect loop.

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, server components, route handlers) |
| UI | React 19, Tailwind CSS 4, shadcn/ui on Base UI, lucide icons |
| Tables and forms | TanStack Table, React Hook Form |
| Auth | Session cookie signed with `jose` (HS256) |
| QR codes | `qrcode` to generate, `jsQR` to scan from the camera |
| Theming | `next-themes` (light and dark) |
| Language | TypeScript |

21 pages, 26 API route handlers.

## How it works

```mermaid
flowchart LR
  B[Browser] -->|session cookie| N[Next.js server]
  N -->|Bearer access token| A[JudoBit API]
  A --> D[(PostgreSQL)]
```

- **Pages are server components.** They fetch on the server through
  `src/lib/actions.ts`, which adds the access token from the session.
- **Client components change data through route handlers** in `src/app/api/`,
  which forward the request to the API with the token. The browser only ever
  talks to the Next.js server.
- **`src/proxy.ts`** runs before every request. It sends signed-out visitors
  to the sign-in page, applies role redirects, blocks cross-site writes, and
  refreshes expired access tokens.
- **Large lists load only what's shown:**
  - trainings are paged on the server, 12 at a time;
  - payments are loaded one month at a time;
  - the dashboard fetches only the date ranges its cards use;
  - members and the leaderboard render one page at a time, while search still
    covers every row.

## Project structure

```
src/
  app/              pages (App Router), one folder per section
    api/            route handlers that forward changes to the API
    (home)/         staff dashboard and the parent/member home
    auth/           sign-in and invite-link account setup
    checkin/, scan/ QR check-in (link landing page and camera scanner)
  components/ui/    shadcn/ui primitives and app components (dialogs, tables, sidebar)
  lib/
    actions.ts      server-side data fetching from the API
    session.ts      session cookie (server-only)
    authFetch.ts    fetch with the session's access token
  proxy.ts          route protection, token refresh, cross-site check
```

## Running locally

Requirements: Node.js 20.9 or newer, and a running
[JudoBit API](https://github.com/MatijaIlic97/judobit-api) with its first admin
account created (see its README).

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `BACKEND_URL` | Base URL of the API, e.g. `http://localhost:4000` |
| `SESSION_SECRET_KEY` | Signs the session cookie. Use a long random value, e.g. from `openssl rand -hex 32` |

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the admin
account. Further accounts are created under **Users** and claimed through
their invite links.

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

## Deployment

- Set `BACKEND_URL` and `SESSION_SECRET_KEY` on the host.
- Serve the app over HTTPS: in production the session cookie is `Secure`, and
  HSTS is sent.
- When a change touches both repos, deploy the API first.

## Security reports

Please report vulnerabilities privately. See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
