# next-template

A reusable Next.js 15 starter with the boring decisions already made.

**Stack:** Next.js 15 (App Router) · Tailwind v4 · Drizzle ORM + libsql/Turso · Better Auth (Google OAuth + Email OTP) · lucide-react · next/font (DM Serif Display + DM Sans + DM Mono) · antfu eslint · husky + lint-staged · GitHub Actions lint workflow.

## Use this template

Click **Use this template** on GitHub, or:

```bash
gh repo create my-app --template Jettonn/next-template --private --clone
cd my-app
```

Then customize:

1. **Edit [`src/lib/constants.ts`](src/lib/constants.ts)** — change `APP_NAME` and `APP_TAGLINE`.
2. **Edit [`package.json`](package.json)** — update `name` and `description`.
3. **Set up env** — copy `.env.example` to `.env` and fill in real values (see Auth section below).

## Prerequisites

- Node 22+ (`.nvmrc` pins this; run `nvm use` if you have nvm)
- [pnpm](https://pnpm.io) 10+
- [Turso CLI](https://docs.turso.tech/cli/installation): `brew install tursodatabase/tap/turso`

## First run

```bash
nvm use
cp .env.example .env
pnpm install
pnpm db:migrate    # apply the auth schema to local.db
pnpm dev           # turso dev + next dev concurrently
```

App at <http://localhost:3000>, local DB at <http://127.0.0.1:8080>.

## Scripts

| Script                                          | What it does                               |
| ----------------------------------------------- | ------------------------------------------ |
| `pnpm dev`                                      | Runs `turso dev` + `next dev` concurrently |
| `pnpm dev:db`                                   | Local Turso dev DB only (`local.db`)       |
| `pnpm build` / `start`                          | Standard Next.js commands                  |
| `pnpm lint` / `pnpm lint:fix`                   | ESLint with antfu config                   |
| `pnpm typecheck`                                | `tsc --noEmit`                             |
| `pnpm db:generate` / `db:migrate` / `db:studio` | Drizzle Kit                                |

## Auth (email OTP + Google via Better Auth)

The auth flow is wired end-to-end. Email OTP is the primary sign-in path (enter your email, get a 6-digit code via [Resend](https://resend.com/)); Google OAuth is the alternative.

- Schema: `user`, `session`, `account`, `verification` tables ([`src/lib/db/schema/auth.ts`](src/lib/db/schema/auth.ts))
- Route handler: [`src/app/api/auth/[...all]/route.ts`](src/app/api/auth/%5B...all%5D/route.ts)
- OTP send endpoint: [`src/app/api/otp/send/route.ts`](src/app/api/otp/send/route.ts) — see note below
- OTP email sender: [`src/lib/otp-email.ts`](src/lib/otp-email.ts)
- Middleware: [`src/middleware.ts`](src/middleware.ts) — guards `/app/*`
- Auth client hook: [`src/hooks/use-auth.ts`](src/hooks/use-auth.ts)
- Sign-in page: [`src/app/sign-in/page.tsx`](src/app/sign-in/page.tsx)
- Protected dashboard: [`src/app/app/page.tsx`](src/app/app/page.tsx)

### Setup steps

1. **Resend** ([resend.com](https://resend.com/)) → create an API key, then **add and verify a domain** at [resend.com/domains](https://resend.com/domains). `RESEND_FROM_EMAIL` must use that verified domain (e.g. `App <noreply@your-domain.com>`) — Resend rejects sends from unverified domains, and the sign-in code never arrives. Without a verified domain you can only use the sandbox sender `onboarding@resend.dev`, which delivers solely to your own Resend account email.
2. **Google Cloud Console → APIs & Services → Credentials** → create OAuth 2.0 Client ID (Web application)
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
3. **Generate a session secret:** `openssl rand -base64 32`
4. **Fill `.env`** with the values from above plus your Turso credentials (or use `file:local.db` for the simplest local dev).
5. **Restart `pnpm dev`** (`.env` is read at process start).

### Deploying (e.g. Vercel)

Set every `.env` var in your host's environment — the env schema is validated at **build time** (`next.config.ts` imports `src/lib/env.ts`), so a missing var fails the build, not just runtime. Two things differ from local:

- `BETTER_AUTH_URL` must be the deployed origin (`https://your-app.com`), and must match the origin registered in Google Console.
- ⚠️ Host env vars are baked in at build — **after changing one, you must redeploy**; editing it does nothing to the running deployment.

### Why OTP sends bypass better-auth's endpoint

better-auth's `/email-otp/send-verification-otp` treats email delivery as a background task: if Resend fails (unverified domain, quota, outage), the error is only logged and the client still gets `{ success: true }` — the UI then claims "we sent a code" that never arrives. [`src/app/api/otp/send/route.ts`](src/app/api/otp/send/route.ts) instead generates the OTP through better-auth's server-only `auth.api.createVerificationOTP` (stored under the same identifier the standard `signIn.emailOtp` verifies against), awaits the Resend delivery, and returns a real error when sending fails. Verification still goes through better-auth unchanged. The cooldown there is in-memory (per-instance) — back it with a shared store + IP keying for production-grade limiting.

## Icons

[lucide-react](https://lucide.dev/):

```tsx
import { Rocket } from "lucide-react";

<Rocket size={22} />
```

## Fonts

DM Serif Display (headings, with italic emphasis), DM Sans (body), DM Mono (code/timestamps) — loaded via `next/font/google`. Tailwind classes:

```html
<h1 class="font-serif">Headings</h1>
<p class="font-sans">Body</p>
<code class="font-mono">2024-05-07T15:30:00Z</code>
```

## Components

- [`src/components/user-avatar.tsx`](src/components/user-avatar.tsx) — `<UserAvatar image name size />` with image + deterministic initials fallback.
- [`src/components/sign-in-form.tsx`](src/components/sign-in-form.tsx) — client component driving the email OTP + Google sign-in flow.
- [`src/components/app-sign-out.tsx`](src/components/app-sign-out.tsx) — client component for the sign-out button.

## Conventions

- File names: kebab-case (enforced by eslint)
- Style: double quotes, semicolons, 2-space indent (antfu config)
- Type definitions: prefer `type` over `interface` (`ts/consistent-type-definitions`)
- Env access: must go through `src/lib/env.ts` (validated with zod). Direct `process.env` access fails the lint rule `node/no-process-env`.
- Server vs client: pages and route handlers are server-side by default; add `"use client"` only where interactivity is needed.

## Pre-commit

`husky` runs `lint-staged` → `pnpm lint` on staged files. The hook sources `nvm.sh` so it always uses the project's Node version regardless of the shell that invoked git.
