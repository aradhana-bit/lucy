# Lucy AI — Authentication & Security

## Provider and infrastructure

Lucy uses Neon Managed Auth (Better Auth) on its dedicated Neon project. The project is in AWS Singapore (`aws-ap-southeast-1`), on the Free plan, with a separate `lucy` database. Managed Auth is enabled on the default `main` branch.

Email/password sign-up and sign-in are enabled. New accounts must verify their email with an OTP before signing in. Password reset revokes existing sessions. Neon's shared SMTP sender is configured for development; production branding and custom SMTP remain deployment tasks.

## Application integration

- The application has been upgraded to Next.js 16 to use the supported Neon Next.js adapter.
- `src/lib/auth/server.ts` initializes the server auth client only when both server environment values exist.
- `src/lib/auth/client.ts` provides the same-origin browser client.
- `/api/auth/[...path]` forwards the Managed Auth handler.
- `proxy.ts` protects application routes and keeps the landing page public.
- `/auth/sign-in` and `/auth/sign-up` provide email/password flows.
- The dashboard verifies the session server-side and provisions a personal workspace on first sign-in.
- The AI route checks the server-side session before processing requests.

The server cookie secret is intentionally not committed. Add it to local and deployment environments.

## Authorization model

Authentication answers who the user is. Authorization decides what that user may access.

- A user may access a workspace only through a matching `workspace_members` row.
- Workspace roles are `owner`, `admin`, and `member`.
- Every workspace-owned read and mutation must scope by the authenticated user's membership and the requested `workspace_id`.
- Never trust a workspace ID, role, user ID, or agent ID supplied by the browser without checking it server-side.
- Deny by default. Return 401 for no valid session and 403 for an authenticated user without permission.
- Do not expose database credentials, auth secrets, provider tokens, or raw session data to the browser.
- Keep audit events free of passwords, tokens, and other secrets.

## Environment

Copy `.env.example` to `.env.local` and configure:

- `NEON_AUTH_BASE_URL`: branch-specific Neon Auth URL (already populated in the template).
- `NEON_AUTH_COOKIE_SECRET`: generate with `openssl rand -base64 32`; never commit it.
- `DATABASE_URL`: pooled application connection string from the Lucy Neon project.
- `DATABASE_URL_UNPOOLED`: direct connection string for migrations only.
- `OPENAI_API_KEY`: server-side OpenAI key; do not use a `NEXT_PUBLIC_` prefix.
- `LUCY_AI_ENABLED`: keep `false` until all auth and abuse controls are verified.

Never paste secrets into source files, commit them, or expose them to the browser.

## Verification checklist

- [ ] Configure local and deployment environment variables.
- [ ] Add the local and production application origins to Neon Auth trusted domains.
- [ ] Sign up a new account and verify the email OTP.
- [ ] Sign in and confirm a personal workspace and nine agent profiles are created.
- [ ] Reload and confirm the session persists.
- [ ] Sign out and confirm protected routes redirect to sign-in.
- [ ] Confirm direct unauthenticated requests to `/api/chat` return 401.
- [ ] Confirm an authenticated request is still rejected while `LUCY_AI_ENABLED=false`.
- [ ] Configure production SMTP before launch.
- [ ] Test password reset and session revocation.

## Current status

Neon infrastructure and Managed Auth are provisioned. Application auth routes, forms, route protection, server-side session checks, and first-login workspace provisioning are committed. End-to-end sign-up/sign-in still needs to be verified against the deployed/local environment after the cookie secret and database connection string are configured.
